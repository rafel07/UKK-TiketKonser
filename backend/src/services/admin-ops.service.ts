import bcrypt from 'bcryptjs';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import { settleOrderAndIssueTicketsTx } from './payment.service';
import { getEventScanLogsService } from './checkin.service';

/**
 * Admin manual verification for stuck payments:
 * Settles order, converts held -> sold, and issues cryptographic QR tickets.
 */
export const verifyManualPaymentAndIssueTicketsService = async (orderId: number) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [orders] = await conn.execute<any[]>(
      `SELECT id, order_code, user_id, status FROM orders WHERE id = ? FOR UPDATE`,
      [orderId]
    );

    if (orders.length === 0) {
      throw new AppError('Order tidak ditemukan', 404);
    }

    const order = orders[0];
    if (order.status === 'PAID' || order.status === 'COMPLETED') {
      await conn.commit();
      return { alreadyPaid: true, orderStatus: order.status, tickets: [] };
    }

    if (order.status === 'CANCELLED' || order.status === 'REFUNDED') {
      throw new AppError(`Order dalam status ${order.status} tidak dapat diverifikasi`, 400);
    }

    const tickets = await settleOrderAndIssueTicketsTx(conn, order, `MANUAL-ADMIN-${Date.now()}`);
    await conn.commit();

    return {
      alreadyPaid: false,
      orderStatus: 'PAID',
      issuedTicketCount: tickets.length,
      tickets,
    };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

/**
 * Admin refund / cancel a ticket and optionally restore stock.
 */
export const refundTicketService = async (
  ticketId: number,
  reason: string,
  restoreStock = true
) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [tickets] = await conn.execute<any[]>(
      `SELECT id, order_id, event_id, ticket_category_id, status FROM tickets WHERE id = ? FOR UPDATE`,
      [ticketId]
    );

    if (tickets.length === 0) {
      throw new AppError('Tiket tidak ditemukan', 404);
    }

    const ticket = tickets[0];
    const upperStatus = String(ticket.status).toUpperCase();

    if (upperStatus === 'CANCELLED') {
      throw new AppError('Tiket sudah dibatalkan sebelumnya', 400);
    }
    if (upperStatus === 'REDEEMED' || upperStatus === 'USED') {
      throw new AppError('Tiket sudah digunakan (redeemed) dan tidak dapat direfund', 400);
    }

    await conn.execute(
      `UPDATE tickets SET status = 'cancelled', cancel_reason = ?, updated_at = NOW() WHERE id = ?`,
      [reason || 'Refund oleh Admin', ticketId]
    );

    if (restoreStock) {
      await conn.execute(
        `UPDATE ticket_categories
         SET sold = GREATEST(0, CAST(sold AS SIGNED) - 1)
         WHERE id = ?`,
        [ticket.ticket_category_id]
      );

      // Re-open event if it was marked sold_out
      await conn.execute(
        `UPDATE events
         SET lifecycle_status = 'published', sale_status = 'OPEN', updated_at = NOW()
         WHERE id = ? AND lifecycle_status = 'sold_out'`,
        [ticket.event_id]
      );
    }

    // Check if all tickets in the order are now cancelled -> mark order REFUNDED
    const [remainingActive] = await conn.execute<any[]>(
      `SELECT COUNT(*) AS cnt FROM tickets WHERE order_id = ? AND status != 'cancelled'`,
      [ticket.order_id]
    );

    if (Number(remainingActive[0]?.cnt || 0) === 0) {
      await conn.execute(
        `UPDATE orders
         SET status = 'REFUNDED', refunded_at = NOW(), refund_reason = ?, updated_at = NOW()
         WHERE id = ?`,
        [reason || 'Seluruh tiket direfund oleh Admin', ticket.order_id]
      );
    }

    await conn.commit();
    return { ticketId, status: 'cancelled', stockRestored: restoreStock };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

/**
 * Cancel an event and flag all PAID orders for refund processing.
 */
export const cancelEventAndFlagOrdersService = async (eventId: number, reason: string) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [events] = await conn.execute<any[]>(
      `SELECT id, title FROM events WHERE id = ? FOR UPDATE`,
      [eventId]
    );
    if (events.length === 0) {
      throw new AppError('Event tidak ditemukan', 404);
    }

    await conn.execute(
      `UPDATE events SET lifecycle_status = 'cancelled', sale_status = 'CLOSED', updated_at = NOW() WHERE id = ?`,
      [eventId]
    );

    // Flag all PAID/COMPLETED orders for this event as NEEDS_REFUND_REVIEW
    const [flaggedResult] = await conn.execute<any>(
      `UPDATE orders o
       JOIN order_items oi ON o.id = oi.order_id
       JOIN ticket_categories tc ON oi.ticket_category_id = tc.id
       SET o.status = 'NEEDS_REFUND_REVIEW',
           o.refund_reason = ?,
           o.updated_at = NOW()
       WHERE tc.event_id = ? AND o.status IN ('PAID', 'COMPLETED')`,
      [reason || 'Konser dibatalkan oleh Admin', eventId]
    );

    // Cancel all active tickets for this event
    await conn.execute(
      `UPDATE tickets
       SET status = 'cancelled', cancel_reason = ?, updated_at = NOW()
       WHERE event_id = ? AND status IN ('active', 'VALID')`,
      [reason || 'Konser dibatalkan oleh Admin', eventId]
    );

    await conn.commit();
    return {
      eventId,
      lifecycleStatus: 'cancelled',
      flaggedOrdersCount: flaggedResult.affectedRows || 0,
    };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

/**
 * Get live ticket inventory, sales revenue, and redeemed count for an event.
 */
export const getAdminEventAnalyticsService = async (eventId: number) => {
  const [categories] = await pool.execute<any[]>(
    `SELECT id, name, price, quota AS kuota_total, sold AS kuota_terjual, held AS kuota_ditahan,
            GREATEST(0, CAST(quota AS SIGNED) - CAST(sold AS SIGNED) - CAST(held AS SIGNED)) AS sisa_tiket
     FROM ticket_categories
     WHERE event_id = ?
     ORDER BY price ASC`,
    [eventId]
  );

  const [revenueRows] = await pool.execute<any[]>(
    `SELECT COALESCE(SUM(oi.subtotal), 0) AS pendapatan
     FROM order_items oi
     JOIN orders o ON oi.order_id = o.id
     JOIN ticket_categories tc ON oi.ticket_category_id = tc.id
     WHERE tc.event_id = ? AND o.status IN ('PAID', 'COMPLETED')`,
    [eventId]
  );

  const [redeemRows] = await pool.execute<any[]>(
    `SELECT
       COUNT(*) AS total_issued,
       SUM(CASE WHEN status IN ('redeemed', 'USED') THEN 1 ELSE 0 END) AS redeemed_count,
       SUM(CASE WHEN status IN ('active', 'VALID') THEN 1 ELSE 0 END) AS active_count,
       SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_count
     FROM tickets
     WHERE event_id = ?`,
    [eventId]
  );

  return {
    eventId,
    categories,
    pendapatan: Number(revenueRows[0]?.pendapatan || 0),
    tickets: redeemRows[0] || { total_issued: 0, redeemed_count: 0, active_count: 0, cancelled_count: 0 },
  };
};

/**
 * Admin reset password for a PETUGAS account.
 */
export const resetStaffPasswordService = async (staffId: number, newPassword: string) => {
  if (!newPassword || newPassword.length < 6) {
    throw new AppError('Password baru minimal 6 karakter', 400);
  }

  const hashed = await bcrypt.hash(newPassword, 10);
  const [result] = await pool.execute<any>(
    `UPDATE users SET password = ?, updated_at = NOW() WHERE id = ? AND role = 'PETUGAS'`,
    [hashed, staffId]
  );

  if (result.affectedRows === 0) {
    throw new AppError('Akun petugas tidak ditemukan', 404);
  }

  return { staffId, message: 'Password petugas berhasil direset' };
};

/**
 * Admin activate or deactivate a PETUGAS account.
 */
export const setStaffActiveStatusService = async (staffId: number, isActive: boolean) => {
  const [result] = await pool.execute<any>(
    `UPDATE users SET is_active = ?, updated_at = NOW() WHERE id = ? AND role = 'PETUGAS'`,
    [isActive ? 1 : 0, staffId]
  );

  if (result.affectedRows === 0) {
    throw new AppError('Akun petugas tidak ditemukan', 404);
  }

  return { staffId, isActive };
};

export const getAdminScanLogsService = async (eventId?: number, limit = 100) => {
  return getEventScanLogsService(eventId, limit);
};
