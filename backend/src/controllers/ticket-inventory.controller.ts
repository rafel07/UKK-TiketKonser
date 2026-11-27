import { Request, Response, NextFunction } from 'express';
import pool from '../config/database';
import {
  createTicketTypeService,
  getEventTicketsService,
  checkTicketAvailabilityService,
  getEventTicketSummaryService,
  isEventSoldOutService,
} from '../services/ticket-inventory.service';
import { sendSuccess, sendCreated } from '../utils/response';

// ────────────────────────────────────────────────────────────────
// TICKET TYPE MANAGEMENT
// ────────────────────────────────────────────────────────────────

export const createTicketType = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { eventId } = req.params;
    const ticket = await createTicketTypeService(parseInt(eventId), req.body);
    sendCreated(res, 'Ticket type berhasil dibuat', ticket);
  } catch (error) {
    next(error);
  }
};

export const getEventTickets = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { eventId } = req.params;
    const tickets = await getEventTicketsService(parseInt(eventId));
    sendSuccess(res, 'Daftar ticket type berhasil diambil', tickets);
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────────────────────
// AVAILABILITY CHECK
// ────────────────────────────────────────────────────────────────

export const checkTicketAvailability = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { ticketTypeId } = req.params;
    const { quantity } = req.query;

    const availability = await checkTicketAvailabilityService(
      parseInt(ticketTypeId),
      parseInt(quantity as string)
    );
    sendSuccess(res, 'Ketersediaan ticket berhasil diverifikasi', availability);
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────────────────────
// INVENTORY SUMMARY
// ────────────────────────────────────────────────────────────────

export const getEventTicketSummary = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { eventId } = req.params;
    const summary = await getEventTicketSummaryService(parseInt(eventId));
    sendSuccess(res, 'Ringkasan inventory ticket berhasil diambil', summary);
  } catch (error) {
    next(error);
  }
};

export const checkEventSoldOut = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { eventId } = req.params;
    const isSoldOut = await isEventSoldOutService(parseInt(eventId));
    sendSuccess(res, 'Status sold out berhasil diverifikasi', {
      is_sold_out: isSoldOut,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tickets/my — User's own issued tickets (with qr_token)
export const getMyTickets = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const [tickets] = await pool.execute<any[]>(
      `SELECT t.id, t.ticket_code, t.qr_token, t.status, t.redeemed_at, t.created_at,
              o.order_code, o.status AS order_status,
              e.id AS event_id, e.title AS event_title, e.location AS venue_name, e.event_date, e.image AS poster_image,
              tc.name AS category_name, tc.price
       FROM tickets t
       JOIN orders o ON t.order_id = o.id
       JOIN events e ON t.event_id = e.id
       JOIN ticket_categories tc ON t.ticket_category_id = tc.id
       WHERE t.user_id = ?
       ORDER BY t.created_at DESC`,
      [userId]
    );
    sendSuccess(res, 'Daftar tiket saya berhasil diambil', tickets);
  } catch (error) {
    next(error);
  }
};

// GET /api/tickets/events/:eventId/live — Live ticket slots (sisa = quota - sold - held)
export const getEventLiveCategories = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const eventId = parseInt(req.params.eventId, 10);
    const [rows] = await pool.execute<any[]>(
      `SELECT id, event_id, name, price, description,
              quota AS kuota_total,
              sold AS kuota_terjual,
              held AS kuota_ditahan,
              GREATEST(0, CAST(quota AS SIGNED) - CAST(sold AS SIGNED) - CAST(held AS SIGNED)) AS sisa_tiket
       FROM ticket_categories
       WHERE event_id = ?
       ORDER BY price ASC`,
      [eventId]
    );
    sendSuccess(res, 'Data slot tiket live berhasil diambil', rows);
  } catch (error) {
    next(error);
  }
};
