import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import crypto from 'crypto';

export interface GenerateQRTokenInput {
  ticketId: number;
  ticketCode: string;
}

// ────────────────────────────────────────────────────────────────
// QR TOKEN GENERATION & VERIFICATION
// ────────────────────────────────────────────────────────────────

export const generateSecureQRTokenService = (ticketCode: string): string => {
  // Create signed token dengan timestamp
  const timestamp = Math.floor(Date.now() / 1000);
  const data = `${ticketCode}:${timestamp}`;
  
  // Sign dengan secret (gunakan dari env)
  const secret = process.env.QR_SECRET || 'default-secret';
  const signature = crypto
    .createHmac('sha256', secret)
    .update(data)
    .digest('hex');

  // Gabung: ticketCode:timestamp:signature
  return `${ticketCode}:${timestamp}:${signature}`;
};

export const verifyQRTokenService = (token: string): { valid: boolean; ticketCode?: string } => {
  try {
    const parts = token.split(':');
    if (parts.length !== 3) {
      return { valid: false };
    }

    const [ticketCode, timestamp, signature] = parts;
    const data = `${ticketCode}:${timestamp}`;
    
    const secret = process.env.QR_SECRET || 'default-secret';
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(data)
      .digest('hex');

    // Verify signature
    if (signature !== expectedSignature) {
      return { valid: false };
    }

    // Verify timestamp tidak terlalu lama (optional: 1 year valid)
    const tokenTime = parseInt(timestamp);
    const now = Math.floor(Date.now() / 1000);
    const maxAge = 365 * 24 * 60 * 60; // 1 year

    if (now - tokenTime > maxAge) {
      return { valid: false };
    }

    return { valid: true, ticketCode };
  } catch (error) {
    return { valid: false };
  }
};

// ────────────────────────────────────────────────────────────────
// TICKET QR CODE VALIDATION FOR CHECK-IN
// ────────────────────────────────────────────────────────────────

export interface ValidateCheckInInput {
  qr_token: string;
  gate_id?: number;
  event_id?: number;
}

export interface CheckInValidationResult {
  valid: boolean;
  error?: string;
  ticket?: {
    id: number;
    code: string;
    user_name: string;
    ticket_type_name: string;
    status: string;
    access_zone?: string;
    seat_code?: string;
    section_name?: string;
  };
}

export const validateCheckInService = async (
  data: ValidateCheckInInput
): Promise<CheckInValidationResult> => {
  // 1. Verify QR token signature
  const tokenVerification = verifyQRTokenService(data.qr_token);
  if (!tokenVerification.valid || !tokenVerification.ticketCode) {
    return { valid: false, error: 'QR token tidak valid atau sudah kadaluarsa' };
  }

  const ticketCode = tokenVerification.ticketCode;

  // 2. Get ticket details
  const [tickets] = await pool.execute<any>(
    `SELECT t.id, t.ticket_code, t.status, t.is_checked_in, t.event_id,
            u.name as user_name, tt.name as ticket_type_name,
            az.name as access_zone, vs.seat_code, vsec.name as section_name
     FROM tickets t
     JOIN users u ON t.user_id = u.id
     JOIN ticket_types tt ON t.ticket_type_id = tt.id
     LEFT JOIN access_zones az ON t.access_zone_id = az.id
     LEFT JOIN venue_seats vs ON t.seat_id = vs.id
     LEFT JOIN venue_sections vsec ON t.section_id = vsec.id
     WHERE t.ticket_code = ?`,
    [ticketCode]
  );

  if (tickets.length === 0) {
    return { valid: false, error: 'Tiket tidak ditemukan' };
  }

  const ticket = tickets[0];

  // 3. Validate ticket status
  if (ticket.status === 'UNPAID') {
    return {
      valid: false,
      error: 'Pembayaran tiket belum berhasil',
      ticket: {
        id: ticket.id,
        code: ticket.ticket_code,
        user_name: ticket.user_name,
        ticket_type_name: ticket.ticket_type_name,
        status: ticket.status,
      },
    };
  }

  if (ticket.status === 'CANCELLED') {
    return {
      valid: false,
      error: 'Tiket sudah dibatalkan',
      ticket: {
        id: ticket.id,
        code: ticket.ticket_code,
        user_name: ticket.user_name,
        ticket_type_name: ticket.ticket_type_name,
        status: ticket.status,
      },
    };
  }

  if (ticket.is_checked_in) {
    return {
      valid: false,
      error: 'Tiket sudah digunakan',
      ticket: {
        id: ticket.id,
        code: ticket.ticket_code,
        user_name: ticket.user_name,
        ticket_type_name: ticket.ticket_type_name,
        status: ticket.status,
      },
    };
  }

  // 4. Validate event (if provided)
  if (data.event_id && ticket.event_id !== data.event_id) {
    return {
      valid: false,
      error: 'Tiket untuk event yang berbeda',
      ticket: {
        id: ticket.id,
        code: ticket.ticket_code,
        user_name: ticket.user_name,
        ticket_type_name: ticket.ticket_type_name,
        status: ticket.status,
      },
    };
  }

  // 5. Validate gate access (if gate provided and ticket has access zone)
  if (data.gate_id && ticket.access_zone) {
    const [gateAccess] = await pool.execute<any>(
      `SELECT id FROM gate_access_zone_mapping gaz
       JOIN access_zones az ON gaz.zone_id = az.id
       WHERE gaz.gate_id = ? AND az.name = ?`,
      [data.gate_id, ticket.access_zone]
    );

    if (gateAccess.length === 0) {
      return {
        valid: false,
        error: `Tiket tidak boleh masuk dari gate ini. Gunakan gate untuk zona: ${ticket.access_zone}`,
        ticket: {
          id: ticket.id,
          code: ticket.ticket_code,
          user_name: ticket.user_name,
          ticket_type_name: ticket.ticket_type_name,
          status: ticket.status,
          access_zone: ticket.access_zone,
        },
      };
    }
  }

  // All validations passed
  return {
    valid: true,
    ticket: {
      id: ticket.id,
      code: ticket.ticket_code,
      user_name: ticket.user_name,
      ticket_type_name: ticket.ticket_type_name,
      status: ticket.status,
      access_zone: ticket.access_zone,
      seat_code: ticket.seat_code,
      section_name: ticket.section_name,
    },
  };
};

// ────────────────────────────────────────────────────────────────
// CHECK-IN LOG
// ────────────────────────────────────────────────────────────────

export const logCheckInAttemptService = async (
  ticketId: number,
  eventId: number,
  staffId: number,
  result: 'SUCCESS' | 'ALREADY_USED' | 'INVALID' | 'WRONG_EVENT' | 'CANCELLED' | 'UNPAID' | 'WRONG_GATE',
  errorMessage?: string,
  gateId?: number
) => {
  await pool.execute(
    `INSERT INTO checkins (ticket_id, event_id, staff_id, gate_id, result, error_message, checked_in_at)
     VALUES (?, ?, ?, ?, ?, ?, NOW())`,
    [ticketId, eventId, staffId, gateId || null, result, errorMessage || null]
  );
};

// ────────────────────────────────────────────────────────────────
// DUPLICATE CHECK-IN PREVENTION (Atomic operation)
// ────────────────────────────────────────────────────────────────

export const performAtomicCheckInService = async (
  ticketId: number,
  staffId: number,
  gateId?: number
) => {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // 1. Get ticket with FOR UPDATE (row lock)
    const [tickets] = await conn.execute<any>(
      'SELECT id, status, is_checked_in, event_id FROM tickets WHERE id = ? FOR UPDATE',
      [ticketId]
    );

    if (tickets.length === 0) {
      throw new AppError('Tiket tidak ditemukan', 404);
    }

    const ticket = tickets[0];

    // 2. Validate still ACTIVE and not checked in
    if (ticket.status !== 'ACTIVE') {
      throw new AppError(`Tiket tidak dapat di-check-in. Status: ${ticket.status}`, 400);
    }

    if (ticket.is_checked_in) {
      throw new AppError('Tiket sudah digunakan', 409);
    }

    // 3. Update ticket atomically
    await conn.execute(
      `UPDATE tickets 
       SET status = 'CHECKED_IN', is_checked_in = TRUE, checked_in_at = NOW(),
           checked_in_by = ?, updated_at = NOW()
       WHERE id = ? AND is_checked_in = FALSE`,
      [staffId, ticketId]
    );

    // 4. Log check-in
    await conn.execute(
      `INSERT INTO checkins (ticket_id, event_id, staff_id, gate_id, result, checked_in_at)
       VALUES (?, ?, ?, ?, 'SUCCESS', NOW())`,
      [ticketId, ticket.event_id, staffId, gateId || null]
    );

    await conn.commit();

    return { success: true, ticket_id: ticketId };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};
