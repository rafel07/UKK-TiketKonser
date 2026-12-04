import { ResultSetHeader } from 'mysql2';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import type { EventRow, TicketCategoryRow, ArtistRow } from '../types/db.types';
import type { CreateEventInput, UpdateEventInput } from '../schemas/event.schema';
import { recordSystemLog } from './system-log.service';
import type { ActorInfo } from './artist.service';

export interface EventSearchQuery {
  search?: string;
  city?: string;
  category?: string;
  genre?: string;
  artistId?: number;
  saleStatus?: string;
  date?: string;
  sort?: string;
  page?: number;
  size?: number;
}

const mapCategories = (categories: TicketCategoryRow[]) =>
  categories.map((c) => {
    const quota = Number(c.quota || 0);
    const sold = Number(c.sold || 0);
    const held = Number(c.held || 0);
    const available = Math.max(0, quota - sold - held);
    return {
      id: c.id,
      event_id: c.event_id,
      name: c.name,
      description: c.description,
      price: Number(c.price),
      quota,
      sold,
      held,
      available,
    };
  });

const getFullEvent = async (eventId: number) => {
  const [events] = await pool.execute<EventRow[]>(
    `SELECT e.id, e.title, e.description, e.location, e.city, e.category, e.genre,
            e.event_date, e.image, e.sale_status, e.lifecycle_status, e.approval_status,
            e.artist_id, e.created_at, e.updated_at,
            a.name AS artist_name, a.image AS artist_image, a.genre AS artist_genre
     FROM events e
     JOIN artists a ON e.artist_id = a.id
     WHERE e.id = ?`,
    [eventId]
  );
  if (events.length === 0) return null;

  const [categories] = await pool.execute<TicketCategoryRow[]>(
    'SELECT id, event_id, name, description, price, quota, sold, held FROM ticket_categories WHERE event_id = ? ORDER BY price ASC',
    [eventId]
  );

  const ev = events[0];
  const mappedCategories = mapCategories(categories);
  const minPrice = mappedCategories.length > 0 ? Math.min(...mappedCategories.map((c) => c.price)) : 0;

  return {
    id: ev.id,
    title: ev.title,
    description: ev.description,
    location: ev.location,
    city: ev.city,
    category: ev.category,
    genre: ev.genre,
    event_date: ev.event_date,
    image: ev.image,
    sale_status: ev.sale_status,
    lifecycle_status: ev.lifecycle_status,
    artist_id: ev.artist_id,
    created_at: ev.created_at,
    updated_at: ev.updated_at,
    min_price: minPrice,
    artist: {
      id: ev.artist_id,
      name: ev.artist_name,
      image: ev.artist_image,
      genre: ev.artist_genre,
    },
    ticketCategories: mappedCategories,
  };
};

export const getAllEventsService = async (params: EventSearchQuery = {}) => {
  const conditions: string[] = [];
  const values: Array<string | number> = [];

  if (params.search && params.search.trim()) {
    conditions.push('(e.title LIKE ? OR e.description LIKE ? OR a.name LIKE ? OR e.location LIKE ?)');
    const search = `%${params.search.trim()}%`;
    values.push(search, search, search, search);
  }
  if (params.city && params.city !== 'Semua Kota') {
    conditions.push('(e.city LIKE ? OR e.location LIKE ?)');
    values.push(`%${params.city}%`, `%${params.city}%`);
  }
  if (params.category && params.category !== 'all') {
    conditions.push('(e.category LIKE ? OR e.genre LIKE ?)');
    values.push(`%${params.category}%`, `%${params.category}%`);
  }
  if (params.artistId) {
    conditions.push('e.artist_id = ?');
    values.push(params.artistId);
  }
  if (params.saleStatus) {
    conditions.push('e.sale_status = ?');
    values.push(params.saleStatus);
  }
  if (params.date) {
    conditions.push('DATE(e.event_date) = ?');
    values.push(params.date);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const allowedSorts: Record<string, string> = {
    date_asc: 'e.event_date ASC',
    date_desc: 'e.event_date DESC',
    title: 'e.title ASC',
    newest: 'e.created_at DESC, e.id DESC',
  };
  const orderBy = allowedSorts[params.sort ?? ''] ?? 'e.created_at DESC, e.id DESC';
  const page = Math.max(params.page ?? 1, 1);
  const size = Math.min(Math.max(params.size ?? 50, 1), 100);
  const offset = (page - 1) * size;

  const [events] = await pool.query<EventRow[]>(
    `SELECT e.id, e.title, e.description, e.location, e.city, e.category, e.genre,
            e.event_date, e.image, e.sale_status, e.lifecycle_status,
            e.artist_id, e.created_at, e.updated_at,
            a.name AS artist_name, a.image AS artist_image, a.genre AS artist_genre
     FROM events e
     JOIN artists a ON e.artist_id = a.id
     ${where}
     ORDER BY ${orderBy}
     LIMIT ? OFFSET ?`,
    [...values, size, offset]
  );

  const results = await Promise.all(
    events.map(async (ev) => {
      const [categories] = await pool.execute<TicketCategoryRow[]>(
        'SELECT id, event_id, name, description, price, quota, sold, held FROM ticket_categories WHERE event_id = ? ORDER BY price ASC',
        [ev.id]
      );
      const mappedCategories = mapCategories(categories);
      const minPrice = mappedCategories.length > 0 ? Math.min(...mappedCategories.map((c) => c.price)) : 0;

      return {
        id: ev.id,
        title: ev.title,
        description: ev.description,
        location: ev.location,
        city: ev.city,
        category: ev.category,
        genre: ev.genre,
        event_date: ev.event_date,
        image: ev.image,
        sale_status: ev.sale_status,
        lifecycle_status: ev.lifecycle_status,
        artist_id: ev.artist_id,
        created_at: ev.created_at,
        updated_at: ev.updated_at,
        min_price: minPrice,
        artist: {
          id: ev.artist_id,
          name: ev.artist_name,
          image: ev.artist_image,
          genre: ev.artist_genre,
        },
        ticketCategories: mappedCategories,
      };
    })
  );

  return results;
};

export const getEventByIdService = async (id: number) => {
  const event = await getFullEvent(id);
  if (!event) throw new AppError('Event tidak ditemukan', 404);
  return event;
};

export const searchEventsService = async (params: EventSearchQuery) => {
  return getAllEventsService(params);
};

export const getUpcomingEventsService = async (params: EventSearchQuery = {}) => {
  return getAllEventsService({ ...params, sort: 'date_asc' });
};

export const getFeaturedEventsService = async (params: EventSearchQuery = {}) => {
  return getAllEventsService({ ...params, size: Math.min(params.size ?? 6, 6) });
};

export const createEventService = async (data: CreateEventInput, actor?: ActorInfo) => {
  const [artists] = await pool.execute<ArtistRow[]>(
    'SELECT id, name FROM artists WHERE id = ?',
    [data.artistId]
  );
  if (artists.length === 0) throw new AppError('Artis tidak ditemukan', 404);

  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO events (title, description, location, city, category, genre, event_date, image, sale_status, lifecycle_status, approval_status, artist_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', 'APPROVED', ?)`,
    [
      data.title,
      data.description || null,
      data.location,
      data.city || null,
      data.category || 'Concert',
      data.genre || null,
      new Date(data.eventDate),
      data.image && data.image.trim() !== '' ? data.image.trim() : null,
      data.saleStatus || 'OPEN',
      data.artistId,
    ]
  );

  const created = await getFullEvent(result.insertId);

  await recordSystemLog({
    userId: actor?.userId,
    userEmail: actor?.email,
    userRole: actor?.role,
    action: 'CREATE_EVENT',
    entityType: 'EVENT',
    entityId: result.insertId,
    description: `Membuat event baru: ${data.title} (Artis: ${artists[0].name})`,
    ipAddress: actor?.ipAddress,
  });

  return created;
};

export const updateEventService = async (id: number, data: UpdateEventInput, actor?: ActorInfo) => {
  const [existing] = await pool.execute<EventRow[]>(
    'SELECT id, title FROM events WHERE id = ?',
    [id]
  );
  if (existing.length === 0) throw new AppError('Event tidak ditemukan', 404);

  if (data.artistId !== undefined) {
    const [artists] = await pool.execute<ArtistRow[]>(
      'SELECT id FROM artists WHERE id = ?',
      [data.artistId]
    );
    if (artists.length === 0) throw new AppError('Artis tidak ditemukan', 404);
  }

  const fields: string[] = [];
  const values: any[] = [];

  if (data.title !== undefined) {
    fields.push('title = ?');
    values.push(data.title);
  }
  if (data.description !== undefined) {
    fields.push('description = ?');
    values.push(data.description || null);
  }
  if (data.location !== undefined) {
    fields.push('location = ?');
    values.push(data.location);
  }
  if (data.city !== undefined) {
    fields.push('city = ?');
    values.push(data.city || null);
  }
  if (data.category !== undefined) {
    fields.push('category = ?');
    values.push(data.category || null);
  }
  if (data.genre !== undefined) {
    fields.push('genre = ?');
    values.push(data.genre || null);
  }
  if (data.eventDate !== undefined) {
    fields.push('event_date = ?');
    values.push(new Date(data.eventDate));
  }
  if (data.image !== undefined) {
    fields.push('image = ?');
    values.push(data.image && data.image.trim() !== '' ? data.image.trim() : null);
  }
  if (data.artistId !== undefined) {
    fields.push('artist_id = ?');
    values.push(data.artistId);
  }
  if (data.saleStatus !== undefined) {
    fields.push('sale_status = ?');
    values.push(data.saleStatus);
  }
  if (data.lifecycleStatus !== undefined) {
    fields.push('lifecycle_status = ?');
    values.push(data.lifecycleStatus);
  }

  if (fields.length === 0) throw new AppError('Tidak ada data yang diperbarui', 400);

  values.push(id);
  await pool.execute(`UPDATE events SET ${fields.join(', ')} WHERE id = ?`, values);

  const updated = await getFullEvent(id);

  await recordSystemLog({
    userId: actor?.userId,
    userEmail: actor?.email,
    userRole: actor?.role,
    action: 'UPDATE_EVENT',
    entityType: 'EVENT',
    entityId: id,
    description: `Memperbarui event: ${updated?.title || existing[0].title}`,
    ipAddress: actor?.ipAddress,
  });

  return updated;
};

export const deleteEventService = async (id: number, actor?: ActorInfo) => {
  const [existing] = await pool.execute<EventRow[]>(
    'SELECT id, title FROM events WHERE id = ?',
    [id]
  );
  if (existing.length === 0) throw new AppError('Event tidak ditemukan', 404);

  const [orderCheck] = await pool.execute<any[]>(
    `SELECT COUNT(*) AS cnt
     FROM order_items oi
     JOIN ticket_categories tc ON oi.ticket_category_id = tc.id
     WHERE tc.event_id = ?`,
    [id]
  );
  if (Number(orderCheck[0]?.cnt || 0) > 0) {
    throw new AppError('Event tidak dapat dihapus karena sudah memiliki pesanan tiket.', 400);
  }

  await pool.execute('DELETE FROM events WHERE id = ?', [id]);

  await recordSystemLog({
    userId: actor?.userId,
    userEmail: actor?.email,
    userRole: actor?.role,
    action: 'DELETE_EVENT',
    entityType: 'EVENT',
    entityId: id,
    description: `Menghapus event: ${existing[0].title}`,
    ipAddress: actor?.ipAddress,
  });
};

export const closeSaleService = async (id: number, actor?: ActorInfo) => {
  const [existing] = await pool.execute<EventRow[]>(
    'SELECT id, title, sale_status FROM events WHERE id = ?',
    [id]
  );
  if (existing.length === 0) throw new AppError('Event tidak ditemukan', 404);

  const nextStatus = existing[0].sale_status === 'OPEN' ? 'CLOSED' : 'OPEN';
  await pool.execute('UPDATE events SET sale_status = ? WHERE id = ?', [nextStatus, id]);

  await recordSystemLog({
    userId: actor?.userId,
    userEmail: actor?.email,
    userRole: actor?.role,
    action: 'UPDATE_EVENT',
    entityType: 'EVENT',
    entityId: id,
    description: `Mengubah status penjualan event "${existing[0].title}" menjadi ${nextStatus}`,
    ipAddress: actor?.ipAddress,
  });

  return getFullEvent(id);
};
