import { ResultSetHeader } from 'mysql2';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import type { TicketCategoryRow, EventRow } from '../types/db.types';
import type { CreateCategoryInput, UpdateCategoryInput } from '../schemas/category.schema';
import { recordSystemLog } from './system-log.service';
import type { ActorInfo } from './artist.service';

export const getAllCategoriesService = async (eventId?: number) => {
  if (eventId) {
    const [rows] = await pool.execute<TicketCategoryRow[]>(
      `SELECT tc.id, tc.event_id, tc.name, tc.description, tc.price, tc.quota, tc.sold, tc.held, tc.created_at,
              GREATEST(0, CAST(tc.quota AS SIGNED) - CAST(tc.sold AS SIGNED) - CAST(tc.held AS SIGNED)) AS available,
              e.title AS event_title, e.sale_status AS event_sale_status, e.event_date, e.location,
              a.name AS artist_name
       FROM ticket_categories tc
       JOIN events e ON tc.event_id = e.id
       JOIN artists a ON e.artist_id = a.id
       WHERE tc.event_id = ?
       ORDER BY tc.price ASC`,
      [eventId]
    );
    return rows;
  }

  const [rows] = await pool.execute<TicketCategoryRow[]>(
    `SELECT tc.id, tc.event_id, tc.name, tc.description, tc.price, tc.quota, tc.sold, tc.held, tc.created_at,
            GREATEST(0, CAST(tc.quota AS SIGNED) - CAST(tc.sold AS SIGNED) - CAST(tc.held AS SIGNED)) AS available,
            e.title AS event_title, e.sale_status AS event_sale_status, e.event_date, e.location,
            a.name AS artist_name
     FROM ticket_categories tc
     JOIN events e ON tc.event_id = e.id
     JOIN artists a ON e.artist_id = a.id
     ORDER BY tc.created_at DESC, tc.price ASC`
  );
  return rows;
};

export const getCategoryByIdService = async (id: number) => {
  const [rows] = await pool.execute<TicketCategoryRow[]>(
    `SELECT tc.id, tc.event_id, tc.name, tc.description, tc.price, tc.quota, tc.sold, tc.held,
            GREATEST(0, CAST(tc.quota AS SIGNED) - CAST(tc.sold AS SIGNED) - CAST(tc.held AS SIGNED)) AS available,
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

export const createCategoryService = async (data: CreateCategoryInput, actor?: ActorInfo) => {
  const [events] = await pool.execute<EventRow[]>(
    'SELECT id, title FROM events WHERE id = ?',
    [data.eventId]
  );
  if (events.length === 0) throw new AppError('Event tidak ditemukan', 404);

  const [result] = await pool.execute<ResultSetHeader>(
    'INSERT INTO ticket_categories (event_id, name, description, price, quota, sold, held) VALUES (?, ?, ?, ?, ?, 0, 0)',
    [data.eventId, data.name, data.description || null, data.price, data.quota]
  );

  const created = await getCategoryByIdService(result.insertId);

  await recordSystemLog({
    userId: actor?.userId,
    userEmail: actor?.email,
    userRole: actor?.role,
    action: 'CREATE_CATEGORY',
    entityType: 'TICKET_CATEGORY',
    entityId: result.insertId,
    description: `Menambahkan kategori tiket "${data.name}" untuk event "${events[0].title}" (Harga: ${data.price}, Kuota: ${data.quota})`,
    ipAddress: actor?.ipAddress,
  });

  return created;
};

export const updateCategoryService = async (id: number, data: UpdateCategoryInput, actor?: ActorInfo) => {
  const [existing] = await pool.execute<TicketCategoryRow[]>(
    'SELECT id, name, sold, held, event_id FROM ticket_categories WHERE id = ?',
    [id]
  );
  if (existing.length === 0) throw new AppError('Kategori tiket tidak ditemukan', 404);

  const usedCount = Number(existing[0].sold || 0) + Number(existing[0].held || 0);
  if (data.quota !== undefined && data.quota < usedCount) {
    throw new AppError(
      `Kuota tidak bisa dikurangi di bawah tiket terjual/ditahan (${usedCount})`,
      400
    );
  }

  if (data.eventId !== undefined) {
    const [events] = await pool.execute<EventRow[]>(
      'SELECT id FROM events WHERE id = ?',
      [data.eventId]
    );
    if (events.length === 0) throw new AppError('Event tidak ditemukan', 404);
  }

  const fields: string[] = [];
  const values: any[] = [];

  if (data.eventId !== undefined) {
    fields.push('event_id = ?');
    values.push(data.eventId);
  }
  if (data.name !== undefined) {
    fields.push('name = ?');
    values.push(data.name);
  }
  if (data.description !== undefined) {
    fields.push('description = ?');
    values.push(data.description || null);
  }
  if (data.price !== undefined) {
    fields.push('price = ?');
    values.push(data.price);
  }
  if (data.quota !== undefined) {
    fields.push('quota = ?');
    values.push(data.quota);
  }

  if (fields.length === 0) throw new AppError('Tidak ada data yang diperbarui', 400);

  values.push(id);
  await pool.execute(`UPDATE ticket_categories SET ${fields.join(', ')} WHERE id = ?`, values);

  const updated = await getCategoryByIdService(id);

  await recordSystemLog({
    userId: actor?.userId,
    userEmail: actor?.email,
    userRole: actor?.role,
    action: 'UPDATE_CATEGORY',
    entityType: 'TICKET_CATEGORY',
    entityId: id,
    description: `Memperbarui kategori tiket "${updated.name}"`,
    ipAddress: actor?.ipAddress,
  });

  return updated;
};

export const deleteCategoryService = async (id: number, actor?: ActorInfo) => {
  const [existing] = await pool.execute<TicketCategoryRow[]>(
    'SELECT id, name, sold, held FROM ticket_categories WHERE id = ?',
    [id]
  );
  if (existing.length === 0) throw new AppError('Kategori tiket tidak ditemukan', 404);
  if (Number(existing[0].sold) > 0 || Number(existing[0].held) > 0) {
    throw new AppError('Kategori tidak dapat dihapus karena sudah ada tiket terjual atau dalam proses pembayaran', 400);
  }

  const [orderItems] = await pool.execute<any[]>(
    'SELECT COUNT(*) AS cnt FROM order_items WHERE ticket_category_id = ?',
    [id]
  );
  if (Number(orderItems[0]?.cnt || 0) > 0) {
    throw new AppError('Kategori tidak dapat dihapus karena terhubung dengan riwayat pesanan', 400);
  }

  await pool.execute('DELETE FROM ticket_categories WHERE id = ?', [id]);

  await recordSystemLog({
    userId: actor?.userId,
    userEmail: actor?.email,
    userRole: actor?.role,
    action: 'DELETE_CATEGORY',
    entityType: 'TICKET_CATEGORY',
    entityId: id,
    description: `Menghapus kategori tiket "${existing[0].name}"`,
    ipAddress: actor?.ipAddress,
  });
};
