import { Request, Response, NextFunction } from 'express';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import { sendSuccess } from '../utils/response';

export const getMyTickets = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const [tickets] = await pool.execute<any[]>(
      `SELECT t.id, t.ticket_code, t.qr_token, t.holder_name, t.status, t.used_at, t.created_at,
              o.id AS order_id, o.order_code, o.status AS order_status,
              e.id AS event_id, e.title AS event_title, e.location AS venue_name, e.city, e.event_date, e.image AS poster_image,
              a.name AS artist_name,
              tc.id AS category_id, tc.name AS category_name, tc.price
       FROM tickets t
       JOIN orders o ON t.order_id = o.id
       JOIN events e ON t.event_id = e.id
       JOIN artists a ON e.artist_id = a.id
       JOIN ticket_categories tc ON t.ticket_category_id = tc.id
       WHERE t.user_id = ?
       ORDER BY t.created_at DESC, t.id DESC`,
      [userId]
    );
    sendSuccess(res, 'Daftar tiket saya berhasil diambil', tickets);
  } catch (error) {
    next(error);
  }
};

export const getTicketById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const param = req.params.id;
    const isNumeric = /^\d+$/.test(param);
    const [rows] = await pool.execute<any[]>(
      `SELECT t.id, t.ticket_code, t.qr_token, t.holder_name, t.status, t.used_at, t.created_at, t.user_id,
              o.id AS order_id, o.order_code, o.status AS order_status, o.payment_method,
              e.id AS event_id, e.title AS event_title, e.location AS venue_name, e.city, e.event_date, e.image AS poster_image,
              a.name AS artist_name,
              tc.id AS category_id, tc.name AS category_name, tc.price,
              u.name AS user_name, u.email AS user_email
       FROM tickets t
       JOIN orders o ON t.order_id = o.id
       JOIN events e ON t.event_id = e.id
       JOIN artists a ON e.artist_id = a.id
       JOIN ticket_categories tc ON t.ticket_category_id = tc.id
       JOIN users u ON t.user_id = u.id
       WHERE ${isNumeric ? 't.id = ?' : 't.ticket_code = ?'}`,
      [isNumeric ? Number(param) : param]
    );

    if (rows.length === 0) {
      throw new AppError('Tiket tidak ditemukan', 404);
    }

    const ticket = rows[0];
    const role = (req.user?.role || '').toUpperCase();
    if (role !== 'ADMIN' && role !== 'SUPERADMIN' && ticket.user_id !== req.user!.userId) {
      throw new AppError('Akses ditolak. Tiket ini bukan milik Anda', 403);
    }

    sendSuccess(res, 'Detail tiket berhasil diambil', ticket);
  } catch (error) {
    next(error);
  }
};

export const getEventLiveCategories = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const eventId = parseInt(req.params.eventId, 10);
    const [rows] = await pool.execute<any[]>(
      `SELECT id, event_id, name, description, price,
              quota,
              sold,
              held,
              GREATEST(0, CAST(quota AS SIGNED) - CAST(sold AS SIGNED) - CAST(held AS SIGNED)) AS available
       FROM ticket_categories
       WHERE event_id = ?
       ORDER BY price ASC`,
      [eventId]
    );
    sendSuccess(res, 'Data kategori tiket live berhasil diambil', rows);
  } catch (error) {
    next(error);
  }
};
