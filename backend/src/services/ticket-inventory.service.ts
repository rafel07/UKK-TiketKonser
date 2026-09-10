import { ResultSetHeader } from 'mysql2';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';

export interface CreateTicketTypeInput {
  name: string;
  code: string;
  description?: string;
  price: number;
  total_quota: number;
  layout_type: 'SEATING' | 'STANDING';
  access_zone_id?: number;
  section_id?: number;
  sales_start: string;
  sales_end: string;
  max_purchase?: number;
  min_purchase?: number;
  benefits?: string;
}

// ────────────────────────────────────────────────────────────────
// TICKET TYPE MANAGEMENT
// ────────────────────────────────────────────────────────────────

export const createTicketTypeService = async (
  eventId: number,
  data: CreateTicketTypeInput
) => {
  // Validate layout type
  if (!['SEATING', 'STANDING'].includes(data.layout_type)) {
    throw new AppError('Layout type tidak valid', 400);
  }

  // Validate pricing
  if (data.price < 0) {
    throw new AppError('Harga tidak boleh negatif', 400);
  }

  if (data.total_quota <= 0) {
    throw new AppError('Kuota harus lebih dari 0', 400);
  }

  // Validate sales window
  const salesStart = new Date(data.sales_start);
  const salesEnd = new Date(data.sales_end);

  if (salesStart >= salesEnd) {
    throw new AppError('Jam penjualan akhir harus setelah jam mulai', 400);
  }

  // Check unique code
  const [existing] = await pool.execute<any>(
    'SELECT id FROM ticket_types WHERE event_id = ? AND code = ?',
    [eventId, data.code]
  );

  if (existing.length > 0) {
    throw new AppError('Ticket type dengan kode ini sudah ada', 409);
  }

  // Validate section/zone based on layout
  if (data.layout_type === 'SEATING' && data.section_id) {
    const [sections] = await pool.execute<any>(
      'SELECT id FROM venue_sections WHERE id = ? AND event_id = ?',
      [data.section_id, eventId]
    );
    if (sections.length === 0) {
      throw new AppError('Section tidak ditemukan', 404);
    }
  }

  if (data.layout_type === 'STANDING' && data.access_zone_id) {
    const [zones] = await pool.execute<any>(
      'SELECT id FROM access_zones WHERE id = ? AND event_id = ?',
      [data.access_zone_id, eventId]
    );
    if (zones.length === 0) {
      throw new AppError('Access zone tidak ditemukan', 404);
    }
  }

  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO ticket_types 
     (event_id, name, code, description, price, total_quota, layout_type,
      access_zone_id, section_id, sales_start, sales_end, max_purchase, min_purchase, benefits)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      eventId,
      data.name,
      data.code,
      data.description || null,
      data.price,
      data.total_quota,
      data.layout_type,
      data.access_zone_id || null,
      data.section_id || null,
      data.sales_start,
      data.sales_end,
      data.max_purchase || 10,
      data.min_purchase || 1,
      data.benefits || null,
    ]
  );

  return getTicketTypeService(result.insertId);
};

export const getTicketTypeService = async (ticketTypeId: number) => {
  const [tickets] = await pool.execute<any>(
    `SELECT id, name, code, description, price, total_quota, sold, layout_type,
            access_zone_id, section_id, sales_start, sales_end, max_purchase, min_purchase,
            benefits, is_active
     FROM ticket_types
     WHERE id = ?`,
    [ticketTypeId]
  );

  if (tickets.length === 0) {
    throw new AppError('Ticket type tidak ditemukan', 404);
  }

  const ticket = tickets[0];

  return {
    ...ticket,
    available: ticket.total_quota - ticket.sold,
    is_sold_out: ticket.sold >= ticket.total_quota,
  };
};

export const getEventTicketsService = async (eventId: number) => {
  const [tickets] = await pool.execute<any>(
    `SELECT id, name, code, price, total_quota, sold, layout_type,
            access_zone_id, section_id, sales_start, sales_end, max_purchase, is_active
     FROM ticket_types
     WHERE event_id = ? AND is_active = TRUE
     ORDER BY price DESC`,
    [eventId]
  );

  return tickets.map((t: any) => ({
    ...t,
    available: t.total_quota - t.sold,
    is_sold_out: t.sold >= t.total_quota,
  }));
};

// ────────────────────────────────────────────────────────────────
// TICKET AVAILABILITY CHECK
// ────────────────────────────────────────────────────────────────

export const checkTicketAvailabilityService = async (
  ticketTypeId: number,
  quantity: number
) => {
  const [tickets] = await pool.execute<any>(
    `SELECT total_quota, sold, max_purchase, sales_start, sales_end
     FROM ticket_types
     WHERE id = ? AND is_active = TRUE`,
    [ticketTypeId]
  );

  if (tickets.length === 0) {
    throw new AppError('Tiket tidak ditemukan atau tidak tersedia', 404);
  }

  const ticket = tickets[0];
  const available = ticket.total_quota - ticket.sold;

  // Check quantity exceeds max
  if (quantity > ticket.max_purchase) {
    throw new AppError(
      `Maksimal pembelian ${ticket.max_purchase} tiket per order`,
      400
    );
  }

  // Check availability
  if (quantity > available) {
    throw new AppError(
      `Tiket tidak cukup. Tersisa: ${available}`,
      409
    );
  }

  // Check sales window
  const now = new Date();
  if (now < new Date(ticket.sales_start)) {
    throw new AppError('Penjualan tiket belum dimulai', 400);
  }

  if (now > new Date(ticket.sales_end)) {
    throw new AppError('Penjualan tiket sudah ditutup', 400);
  }

  return {
    available,
    max_purchase: ticket.max_purchase,
    is_available: available > 0,
  };
};

// ────────────────────────────────────────────────────────────────
// TICKET INVENTORY UPDATES (after payment)
// ────────────────────────────────────────────────────────────────

export const incrementTicketSoldService = async (
  ticketTypeId: number,
  quantity: number
) => {
  const [result] = await pool.execute<any>(
    `UPDATE ticket_types 
     SET sold = sold + ?, updated_at = NOW()
     WHERE id = ?`,
    [quantity, ticketTypeId]
  );

  if (result.affectedRows === 0) {
    throw new AppError('Ticket type tidak ditemukan', 404);
  }

  return result;
};

// Decrement sold (for cancellation)
export const decrementTicketSoldService = async (
  ticketTypeId: number,
  quantity: number
) => {
  await pool.execute(
    `UPDATE ticket_types 
     SET sold = MAX(0, sold - ?), updated_at = NOW()
     WHERE id = ?`,
    [quantity, ticketTypeId]
  );
};

// ────────────────────────────────────────────────────────────────
// GET TICKET INVENTORY SUMMARY
// ────────────────────────────────────────────────────────────────

export const getEventTicketSummaryService = async (eventId: number) => {
  const [summary] = await pool.execute<any>(
    `SELECT 
        SUM(total_quota) as total_quota,
        SUM(sold) as total_sold,
        COUNT(*) as total_types
     FROM ticket_types
     WHERE event_id = ? AND is_active = TRUE`,
    [eventId]
  );

  if (!summary || !summary[0]) {
    return {
      total_quota: 0,
      total_sold: 0,
      total_types: 0,
      available: 0,
      sold_out_percentage: 0,
    };
  }

  const result = summary[0];
  const available = (result.total_quota || 0) - (result.total_sold || 0);
  const percentage =
    (result.total_quota || 0) > 0
      ? Math.round(((result.total_sold || 0) / (result.total_quota || 0)) * 100)
      : 0;

  return {
    total_quota: result.total_quota || 0,
    total_sold: result.total_sold || 0,
    available,
    total_types: result.total_types || 0,
    sold_out_percentage: percentage,
  };
};

// Check if event is sold out
export const isEventSoldOutService = async (eventId: number) => {
  const [result] = await pool.execute<any>(
    `SELECT COUNT(*) as not_sold_out
     FROM ticket_types
     WHERE event_id = ? AND is_active = TRUE
     AND sold < total_quota`,
    [eventId]
  );

  return result[0].not_sold_out === 0;
};
