import { ResultSetHeader } from 'mysql2';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import type { TicketCategoryRow, EventRow } from '../types/db.types';
import type { CreateCategoryInput, UpdateCategoryInput } from '../schemas/category.schema';

export const getAllCategoriesService = async (eventId?: number) => {
  if (eventId) {
    const [rows] = await pool.execute<TicketCategoryRow[]>(
      `SELECT tc.id, tc.event_id, tc.name, tc.price, tc.quota, tc.sold, tc.created_at,
              e.title AS event_title, e.sale_status AS event_sale_status
       FROM ticket_categories tc
       JOIN events e ON tc.event_id = e.id
       WHERE tc.event_id = ?
       ORDER BY tc.price ASC`,
      [eventId]
    );
    return rows;
  }

  const [rows] = await pool.execute<TicketCategoryRow[]>(
    `SELECT tc.id, tc.event_id, tc.name, tc.price, tc.quota, tc.sold, tc.created_at,
            e.title AS event_title, e.sale_status AS event_sale_status
     FROM ticket_categories tc
     JOIN events e ON tc.event_id = e.id
     ORDER BY tc.price ASC`
  );
  return rows;
};

export const getCategoryByIdService = async (id: number) => {
  const [rows] = await pool.execute<TicketCategoryRow[]>(
    `SELECT tc.id, tc.event_id, tc.name, tc.price, tc.quota, tc.sold,
            tc.created_at, tc.updated_at,
            e.title AS event_title, e.location, e.event_date, e.sale_status AS event_sale_status
     FROM ticket_categories tc
     JOIN events e ON tc.event_id = e.id
     WHERE tc.id = ?`,
    [id]
  );
  if (rows.length === 0) throw new AppError('Kategori tiket tidak ditemukan', 404);
  return rows[0];
};

export const createCategoryService = async (data: CreateCategoryInput) => {
  const [events] = await pool.execute<EventRow[]>(
    'SELECT id FROM events WHERE id = ?', [data.eventId]
  );
  if (events.length === 0) throw new AppError('Event tidak ditemukan', 404);

  const [result] = await pool.execute<ResultSetHeader>(
    'INSERT INTO ticket_categories (event_id, name, price, quota, sold) VALUES (?, ?, ?, ?, 0)',
    [data.eventId, data.name, data.price, data.quota]
  );

  const [rows] = await pool.execute<TicketCategoryRow[]>(
    'SELECT id, event_id, name, price, quota, sold, created_at FROM ticket_categories WHERE id = ?',
    [result.insertId]
  );
  return rows[0];
};

export const updateCategoryService = async (id: number, data: UpdateCategoryInput) => {
  const [existing] = await pool.execute<TicketCategoryRow[]>(
    'SELECT id, sold FROM ticket_categories WHERE id = ?', [id]
  );
  if (existing.length === 0) throw new AppError('Kategori tiket tidak ditemukan', 404);

  if (data.quota !== undefined && data.quota < existing[0].sold) {
    throw new AppError(
      `Kuota tidak bisa dikurangi di bawah tiket terjual (${existing[0].sold})`, 400
    );
  }

  const fields: string[] = [];
  const values: any[] = [];

  if (data.name !== undefined)  { fields.push('name = ?');  values.push(data.name); }
  if (data.price !== undefined) { fields.push('price = ?'); values.push(data.price); }
  if (data.quota !== undefined) { fields.push('quota = ?'); values.push(data.quota); }

  if (fields.length === 0) throw new AppError('Tidak ada data yang diperbarui', 400);

  values.push(id);
  await pool.execute(`UPDATE ticket_categories SET ${fields.join(', ')} WHERE id = ?`, values);

  const [rows] = await pool.execute<TicketCategoryRow[]>(
    'SELECT id, event_id, name, price, quota, sold, updated_at FROM ticket_categories WHERE id = ?', [id]
  );
  return rows[0];
};

export const deleteCategoryService = async (id: number) => {
  const [existing] = await pool.execute<TicketCategoryRow[]>(
    'SELECT id, sold FROM ticket_categories WHERE id = ?', [id]
  );
  if (existing.length === 0) throw new AppError('Kategori tiket tidak ditemukan', 404);
  if (existing[0].sold > 0) throw new AppError('Kategori tidak dapat dihapus, sudah ada tiket terjual', 400);
  await pool.execute('DELETE FROM ticket_categories WHERE id = ?', [id]);
};
