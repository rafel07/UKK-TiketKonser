import { ResultSetHeader } from 'mysql2';
import pool from '../config/database';

export type ScanResultCode = 'VALID' | 'SUDAH DIPAKAI' | 'DIBATALKAN' | 'TIDAK VALID';
export type ScanLogEnum = 'VALID' | 'ALREADY_REDEEMED' | 'CANCELLED' | 'INVALID';

export interface AtomicScanResponse {
  valid: boolean;
  result: ScanResultCode;
  message: string;
  ticket?: {
    id: number;
    ticketCode: string;
    eventId: number;
    eventTitle: string;
    categoryName: string;
    holderName: string;
    holderEmail: string;
    status: string;
    redeemedAt?: string | null;
    redeemedBy?: string | null;
  };
}

const insertScanLog = async (params: {
  ticketId: number | null;
  qrToken: string;
  eventId: number | null;
  staffId: number;
  result: ScanLogEnum;
  message: string;
}) => {
  await pool.execute(
    `INSERT INTO scan_logs (ticket_id, qr_token, event_id, staff_id, result, message, scanned_at)
     VALUES (?, ?, ?, ?, ?, ?, NOW())`,
    [
      params.ticketId,
      params.qrToken.slice(0, 255),
      params.eventId,
      params.staffId,
      params.result,
      params.message.slice(0, 255),
    ]
  );
};

/**
 * Atomic QR scan & redemption:
 * UPDATE tickets SET status='redeemed', redeemed_at=NOW(), redeemed_by=:petugas
 * WHERE qr_token=:token AND status IN ('active', 'VALID')
 */
export const scanAndRedeemTicketAtomicService = async (
  qrToken: string,
  staffId: number
): Promise<AtomicScanResponse> => {
  const cleanToken = qrToken.trim();

  // 1. Atomic single-statement redemption
  const [updateResult] = await pool.execute<ResultSetHeader>(
    `UPDATE tickets
     SET status = 'redeemed',
         redeemed_at = NOW(),
         used_at = NOW(),
         redeemed_by = ?,
         updated_at = NOW()
     WHERE qr_token = ? AND status IN ('active', 'VALID')`,
    [staffId, cleanToken]
  );

  // Query ticket details for response & logging
  const [rows] = await pool.execute<any[]>(
    `SELECT t.id, t.ticket_code, t.event_id, t.status, t.redeemed_at, t.used_at, t.redeemed_by,
            e.title AS event_title,
            tc.name AS category_name,
            u.name AS holder_name, u.email AS holder_email,
            staff.name AS redeemed_by_name
     FROM tickets t
     JOIN events e ON t.event_id = e.id
     JOIN ticket_categories tc ON t.ticket_category_id = tc.id
     JOIN users u ON t.user_id = u.id
     LEFT JOIN users staff ON t.redeemed_by = staff.id
     WHERE t.qr_token = ?`,
    [cleanToken]
  );

  if (updateResult.affectedRows === 1 && rows.length > 0) {
    const t = rows[0];
    const msg = 'VALID - Berikan gelang kepada penonton.';

    await insertScanLog({
      ticketId: t.id,
      qrToken: cleanToken,
      eventId: t.event_id,
      staffId,
      result: 'VALID',
      message: msg,
    });

    return {
      valid: true,
      result: 'VALID',
      message: msg,
      ticket: {
        id: t.id,
        ticketCode: t.ticket_code,
        eventId: t.event_id,
        eventTitle: t.event_title,
        categoryName: t.category_name,
        holderName: t.holder_name,
        holderEmail: t.holder_email,
        status: t.status,
        redeemedAt: t.redeemed_at,
        redeemedBy: t.redeemed_by_name,
      },
    };
  }

  // 2. affectedRows === 0 -> determine reason
  if (rows.length === 0) {
    const msg = 'TIDAK VALID - QR token tidak terdaftar di sistem.';
    await insertScanLog({
      ticketId: null,
      qrToken: cleanToken,
      eventId: null,
      staffId,
      result: 'INVALID',
      message: msg,
    });

    return {
      valid: false,
      result: 'TIDAK VALID',
      message: msg,
    };
  }

  const existing = rows[0];
  const upperStatus = String(existing.status).toUpperCase();

  if (upperStatus === 'REDEEMED' || upperStatus === 'USED') {
    const redeemedAt = existing.redeemed_at || existing.used_at;
    const staffName = existing.redeemed_by_name || `Petugas #${existing.redeemed_by || '-'}`;
    const timeStr = redeemedAt ? new Date(redeemedAt).toLocaleString('id-ID') : '-';
    const msg = `SUDAH DIPAKAI pada ${timeStr} oleh ${staffName}.`;

    await insertScanLog({
      ticketId: existing.id,
      qrToken: cleanToken,
      eventId: existing.event_id,
      staffId,
      result: 'ALREADY_REDEEMED',
      message: msg,
    });

    return {
      valid: false,
      result: 'SUDAH DIPAKAI',
      message: msg,
      ticket: {
        id: existing.id,
        ticketCode: existing.ticket_code,
        eventId: existing.event_id,
        eventTitle: existing.event_title,
        categoryName: existing.category_name,
        holderName: existing.holder_name,
        holderEmail: existing.holder_email,
        status: existing.status,
        redeemedAt,
        redeemedBy: staffName,
      },
    };
  }

  // Cancelled / refunded
  const msg = 'DIBATALKAN - Tiket ini sudah dibatalkan atau direfund.';
  await insertScanLog({
    ticketId: existing.id,
    qrToken: cleanToken,
    eventId: existing.event_id,
    staffId,
    result: 'CANCELLED',
    message: msg,
  });

  return {
    valid: false,
    result: 'DIBATALKAN',
    message: msg,
    ticket: {
      id: existing.id,
      ticketCode: existing.ticket_code,
      eventId: existing.event_id,
      eventTitle: existing.event_title,
      categoryName: existing.category_name,
      holderName: existing.holder_name,
      holderEmail: existing.holder_email,
      status: existing.status,
    },
  };
};

/**
 * Get scan logs for an event (or all events) for staff/admin dispute resolution.
 */
export const getEventScanLogsService = async (eventId?: number, limit = 100) => {
  const safeLimit = Math.min(Math.max(1, Number(limit) || 100), 500);
  if (eventId) {
    const [logs] = await pool.execute<any[]>(
      `SELECT sl.*, t.ticket_code, u.name AS staff_name, u.email AS staff_email, e.title AS event_title
       FROM scan_logs sl
       LEFT JOIN tickets t ON sl.ticket_id = t.id
       LEFT JOIN users u ON sl.staff_id = u.id
       LEFT JOIN events e ON sl.event_id = e.id
       WHERE sl.event_id = ?
       ORDER BY sl.scanned_at DESC
       LIMIT ?`,
      [eventId, safeLimit]
    );
    return logs;
  }

  const [logs] = await pool.execute<any[]>(
    `SELECT sl.*, t.ticket_code, u.name AS staff_name, u.email AS staff_email, e.title AS event_title
     FROM scan_logs sl
     LEFT JOIN tickets t ON sl.ticket_id = t.id
     LEFT JOIN users u ON sl.staff_id = u.id
     LEFT JOIN events e ON sl.event_id = e.id
     ORDER BY sl.scanned_at DESC
     LIMIT ?`,
    [safeLimit]
  );
  return logs;
};

/**
 * Get check-in stats for an event (total issued, redeemed, remaining active, cancelled).
 */
export const getEventCheckInStatsService = async (eventId: number) => {
  const [rows] = await pool.execute<any[]>(
    `SELECT
       COUNT(*) AS total_tickets,
       SUM(CASE WHEN status IN ('redeemed', 'USED') THEN 1 ELSE 0 END) AS redeemed_count,
       SUM(CASE WHEN status IN ('active', 'VALID') THEN 1 ELSE 0 END) AS active_count,
       SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_count
     FROM tickets
     WHERE event_id = ?`,
    [eventId]
  );
  return rows[0] || { total_tickets: 0, redeemed_count: 0, active_count: 0, cancelled_count: 0 };
};
