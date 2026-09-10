import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middlewares/error.middleware';
import pool from '../config/database';
import {
  validateCheckInService,
  performAtomicCheckInService,
  logCheckInAttemptService,
  verifyQRTokenService,
} from '../services/checkin.service';
import { sendSuccess } from '../utils/response';

// ────────────────────────────────────────────────────────────────
// QR VALIDATION (Pre-check-in)
// ────────────────────────────────────────────────────────────────

export const validateQRCode = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { qr_token } = req.body;

    if (!qr_token) {
      return next(new AppError('QR token tidak ditemukan', 400));
    }

    // Basic token verification
    const tokenCheck = verifyQRTokenService(qr_token);
    if (!tokenCheck.valid) {
      return next(new AppError('QR token tidak valid atau kadaluarsa', 400));
    }

    // Detailed check-in validation
    const validation = await validateCheckInService({
      qr_token,
      gate_id: req.body.gate_id,
      event_id: req.body.event_id,
    });

    if (!validation.valid) {
      return next(new AppError(validation.error || 'Validasi gagal', 400));
    }

    sendSuccess(res, 'QR Code valid', validation.ticket);
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────────────────────
// PERFORM CHECK-IN (Atomic operation)
// ────────────────────────────────────────────────────────────────

export const performCheckIn = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { qr_token, gate_id } = req.body;
    const staffId = req.user?.userId;

    if (!qr_token) {
      return next(new AppError('QR token tidak ditemukan', 400));
    }

    if (!staffId) {
      return next(new AppError('Staff tidak terautentikasi', 401));
    }

    // 1. Validate QR token
    const tokenCheck = verifyQRTokenService(qr_token);
    if (!tokenCheck.valid || !tokenCheck.ticketCode) {
      return next(new AppError('QR token tidak valid atau kadaluarsa', 400));
    }

    // 2. Get ticket code dari token
    const ticketCode = tokenCheck.ticketCode;

    // 3. Get ticket ID
    const [tickets] = await pool.execute<any>(
      'SELECT id, event_id FROM tickets WHERE ticket_code = ?',
      [ticketCode]
    );

    if (tickets.length === 0) {
      return next(new AppError('Tiket tidak ditemukan', 404));
    }

    const { id: ticketId, event_id: eventId } = tickets[0];

    // 4. Perform atomic check-in
    await performAtomicCheckInService(ticketId, staffId, gate_id);

    // 5. Log success
    await logCheckInAttemptService(
      ticketId,
      eventId,
      staffId,
      'SUCCESS',
      undefined,
      gate_id
    );

    sendSuccess(res, 'Check-in berhasil', { ticket_id: ticketId });
  } catch (error) {
    // Log error
    if (error instanceof AppError) {
      const { qr_token } = req.body;
      const tokenCheck = verifyQRTokenService(qr_token);
      if (tokenCheck.valid && tokenCheck.ticketCode) {
        try {
          const [tickets] = await pool.execute<any>(
            'SELECT id, event_id FROM tickets WHERE ticket_code = ?',
            [tokenCheck.ticketCode]
          );
          if (tickets.length > 0) {
            const staffId = req.user?.userId;
            if (staffId) {
              await logCheckInAttemptService(
                tickets[0].id,
                tickets[0].event_id,
                staffId,
                'INVALID',
                error.message,
                req.body.gate_id
              );
            }
          }
        } catch (logError) {
          // Silent fail on logging
        }
      }
    }
    next(error);
  }
};

// ────────────────────────────────────────────────────────────────
// GET CHECK-IN HISTORY
// ────────────────────────────────────────────────────────────────

export const getCheckInHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { eventId } = req.params;
    const { page = 1, limit = 50, result } = req.query;

    let query = `SELECT c.id, c.ticket_id, c.result, c.error_message,
                        t.ticket_code, u.name as user_name, tt.name as ticket_type_name,
                        s.name as staff_name, g.name as gate_name, c.checked_in_at
                 FROM checkins c
                 JOIN tickets t ON c.ticket_id = t.id
                 JOIN users u ON t.user_id = u.id
                 JOIN ticket_types tt ON t.ticket_type_id = tt.id
                 LEFT JOIN users s ON c.staff_id = s.id
                 LEFT JOIN venue_gates g ON c.gate_id = g.id
                 WHERE c.event_id = ?`;

    const values: any[] = [parseInt(eventId as string)];

    if (result) {
      query += ' AND c.result = ?';
      values.push(result);
    }

    query += ' ORDER BY c.checked_in_at DESC LIMIT ? OFFSET ?';
    values.push(parseInt(limit as string), (parseInt(page as string) - 1) * parseInt(limit as string));

    const [logs] = await pool.execute(query, values);

    sendSuccess(res, 'History check-in berhasil diambil', logs);
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────────────────────
// GET CHECK-IN STATS
// ────────────────────────────────────────────────────────────────

export const getCheckInStats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { eventId } = req.params;

    // Total checked in
    const [checkedInCount] = await pool.execute<any>(
      `SELECT COUNT(*) as count FROM tickets WHERE event_id = ? AND is_checked_in = TRUE`,
      [parseInt(eventId as string)]
    );

    // Breakdown by ticket type
    const [byTicketType] = await pool.execute<any>(
      `SELECT tt.name, COUNT(t.id) as total, 
              SUM(IF(t.is_checked_in, 1, 0)) as checked_in
       FROM ticket_types tt
       LEFT JOIN tickets t ON tt.id = t.ticket_type_id
       WHERE tt.event_id = ?
       GROUP BY tt.id`,
      [parseInt(eventId as string)]
    );

    // Breakdown by gate
    const [byGate] = await pool.execute<any>(
      `SELECT g.name, COUNT(c.id) as count
       FROM checkins c
       JOIN venue_gates g ON c.gate_id = g.id
       WHERE c.event_id = ?
       GROUP BY g.id`,
      [parseInt(eventId as string)]
    );

    sendSuccess(res, 'Statistik check-in berhasil diambil', {
      total_checked_in: checkedInCount[0]?.count || 0,
      by_ticket_type: byTicketType,
      by_gate: byGate,
    });
  } catch (error) {
    next(error);
  }
};
