import { ResultSetHeader } from 'mysql2';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import type { CreateOrganizerInput, UpdateOrganizerInput } from '../schemas/organizer.schema';

// Get organizer by user ID
export const getOrganizerByUserIdService = async (userId: number) => {
  const [organizers] = await pool.execute<any>(
    `SELECT o.id, o.user_id, o.name, o.description, o.logo, o.created_at, o.updated_at
     FROM organizers o
     WHERE o.user_id = ?`,
    [userId]
  );

  if (organizers.length === 0) return null;
  return organizers[0];
};

// Get organizer profile with event count
export const getOrganizerProfileService = async (organizerId: number) => {
  const [organizer] = await pool.execute<any>(
    `SELECT o.id, o.user_id, o.name, o.description, o.logo, o.created_at,
            u.email, COUNT(e.id) as event_count
     FROM organizers o
     JOIN users u ON o.user_id = u.id
     LEFT JOIN events e ON o.id = e.organizer_id AND e.approval_status = 'APPROVED'
     WHERE o.id = ?
     GROUP BY o.id`,
    [organizerId]
  );

  if (organizer.length === 0) {
    throw new AppError('Organizer tidak ditemukan', 404);
  }

  return organizer[0];
};

// Create organizer profile
export const createOrganizerService = async (userId: number, data: CreateOrganizerInput) => {
  // Check if organizer already exists
  const [existing] = await pool.execute<any>(
    'SELECT id FROM organizers WHERE user_id = ?',
    [userId]
  );

  if (existing.length > 0) {
    throw new AppError('Profil organizer sudah ada', 409);
  }

  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO organizers (user_id, name, description, logo)
     VALUES (?, ?, ?, ?)`,
    [userId, data.name, data.description || null, data.logo || null]
  );

  // Update user role to ORGANIZER
  await pool.execute(
    'UPDATE users SET role = ? WHERE id = ?',
    ['ORGANIZER', userId]
  );

  const organizer = await getOrganizerByUserIdService(userId);
  return organizer;
};

// Update organizer profile
export const updateOrganizerService = async (
  organizerId: number,
  data: UpdateOrganizerInput
) => {
  const updates: string[] = [];
  const values: any[] = [];

  if (data.name) {
    updates.push('name = ?');
    values.push(data.name);
  }

  if (data.description !== undefined) {
    updates.push('description = ?');
    values.push(data.description || null);
  }

  if (data.logo !== undefined) {
    updates.push('logo = ?');
    values.push(data.logo || null);
  }

  if (updates.length === 0) {
    throw new AppError('Tidak ada data yang diubah', 400);
  }

  updates.push('updated_at = NOW()');
  values.push(organizerId);

  await pool.execute(
    `UPDATE organizers SET ${updates.join(', ')} WHERE id = ?`,
    values
  );

  const organizer = await getOrganizerProfileService(organizerId);
  return organizer;
};

// Get organizer's events
export const getOrganizerEventsService = async (
  organizerId: number,
  status?: string
) => {
  let query = `
    SELECT e.id, e.title, e.description, e.location, e.event_date,
           e.image, e.sale_status, e.approval_status, e.created_at,
           COUNT(DISTINCT tc.id) as ticket_categories_count,
           SUM(tc.sold) as total_tickets_sold,
           SUM(tc.quota) as total_quota
    FROM events e
    LEFT JOIN ticket_categories tc ON e.id = tc.event_id
    WHERE e.organizer_id = ?
  `;
  const values: any[] = [organizerId];

  if (status) {
    query += ' AND e.approval_status = ?';
    values.push(status);
  }

  query += ' GROUP BY e.id ORDER BY e.event_date DESC';

  const [events] = await pool.execute<any>(query, values);
  return events;
};

// Get event analytics for organizer
export const getEventAnalyticsService = async (eventId: number, organizerId: number) => {
  // Verify event belongs to organizer
  const [events] = await pool.execute<any>(
    'SELECT id FROM events WHERE id = ? AND organizer_id = ?',
    [eventId, organizerId]
  );

  if (events.length === 0) {
    throw new AppError('Event tidak ditemukan atau bukan milik organizer ini', 404);
  }

  // Get ticket sales summary
  const [ticketSales] = await pool.execute<any>(
    `SELECT tc.name, tc.price, tc.quota, tc.sold,
            (tc.sold * tc.price) as revenue
     FROM ticket_categories tc
     WHERE tc.event_id = ?
     ORDER BY tc.price ASC`,
    [eventId]
  );

  // Get daily sales
  const [dailySales] = await pool.execute<any>(
    `SELECT DATE(o.created_at) as date, 
            COUNT(DISTINCT o.id) as orders,
            SUM(o.total_amount) as revenue
     FROM orders o
     JOIN order_items oi ON o.id = oi.order_id
     JOIN ticket_categories tc ON oi.ticket_category_id = tc.id
     WHERE tc.event_id = ? AND o.status = 'PAID'
     GROUP BY DATE(o.created_at)
     ORDER BY date DESC
     LIMIT 30`,
    [eventId]
  );

  const totalRevenue = ticketSales.reduce((sum: number, item: any) => sum + (item.revenue || 0), 0);
  const totalTickets = ticketSales.reduce((sum: number, item: any) => sum + item.sold, 0);

  return {
    ticketSales,
    dailySales,
    totalRevenue,
    totalTickets,
    conversionRate: ticketSales.length > 0
      ? (totalTickets / ticketSales.reduce((sum: number, item: any) => sum + item.quota, 0)) * 100
      : 0,
  };
};
