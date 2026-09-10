import { ResultSetHeader } from 'mysql2';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import type { EventRow, TicketCategoryRow, ArtistRow } from '../types/db.types';
import type { CreateEventInput, UpdateEventInput } from '../schemas/event.schema';
import { eventProvider } from './event-providers';
import type { EventSearchParams } from './event-providers/EventProvider';

// Ambil event lengkap beserta artist dan ticket categories
const getFullEvent = async (eventId: number) => {
  const [events] = await pool.execute<EventRow[]>(
    `SELECT e.id, e.title, e.description, e.location, e.event_date,
            e.image, e.sale_status, e.artist_id, e.created_at, e.updated_at,
            a.name AS artist_name, a.image AS artist_image
     FROM events e
     JOIN artists a ON e.artist_id = a.id
     WHERE e.id = ?`,
    [eventId]
  );
  if (events.length === 0) return null;

  const [categories] = await pool.execute<TicketCategoryRow[]>(
    'SELECT id, name, price, quota, sold FROM ticket_categories WHERE event_id = ? ORDER BY price ASC',
    [eventId]
  );

  const ev = events[0];
  return {
    id: ev.id, title: ev.title, description: ev.description,
    location: ev.location, event_date: ev.event_date,
    image: ev.image, sale_status: ev.sale_status,
    artist_id: ev.artist_id, created_at: ev.created_at, updated_at: ev.updated_at,
    artist: { id: ev.artist_id, name: ev.artist_name, image: ev.artist_image },
    ticketCategories: categories,
  };
};

export const getAllEventsService = async (params: EventSearchParams = {}) => {
  if (eventProvider) {
    try {
      return await eventProvider.listEvents(params);
    } catch (error) {
      console.error('External event provider failed, using database fallback:', error);
    }
  }

  const conditions: string[] = [];
  const values: Array<string | number> = [];
  if (params.search) {
    conditions.push('(e.title LIKE ? OR e.description LIKE ? OR a.name LIKE ? OR e.location LIKE ?)');
    const search = `%${params.search}%`;
    values.push(search, search, search, search);
  }
  if (params.city) {
    conditions.push('e.location LIKE ?');
    values.push(`%${params.city}%`);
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
  };
  const orderBy = allowedSorts[params.sort ?? ''] ?? 'e.event_date ASC';
  const page = Math.max(params.page ?? 1, 1);
  const size = Math.min(Math.max(params.size ?? 20, 1), 100);
  const offset = (page - 1) * size;

  const [events] = await pool.execute<EventRow[]>(
    `SELECT e.id, e.title, e.description, e.location, e.event_date,
            e.image, e.sale_status AS event_sale_status, e.artist_id, e.created_at,
            a.name AS artist_name, a.image AS artist_image
     FROM events e
     JOIN artists a ON e.artist_id = a.id
     ${where}
     ORDER BY ${orderBy}
     LIMIT ? OFFSET ?`,
    [...values, size, offset]
  );

  const results = await Promise.all(events.map(async (ev) => {
    const [categories] = await pool.execute<TicketCategoryRow[]>(
      'SELECT id, name, price, quota, sold FROM ticket_categories WHERE event_id = ? ORDER BY price ASC',
      [ev.id]
    );
    return {
      id: ev.id, title: ev.title, description: ev.description,
      location: ev.location, event_date: ev.event_date,
      image: ev.image, sale_status: ev.sale_status,
      artist_id: ev.artist_id, created_at: ev.created_at,
      artist: { id: ev.artist_id, name: ev.artist_name, image: ev.artist_image },
      ticketCategories: categories,
    };
  }));

  return results;
};

export const getEventByIdService = async (id: number) => {
  const event = await getFullEvent(id);
  if (!event) throw new AppError('Event tidak ditemukan', 404);
  return event;
};

export const searchEventsService = async (params: EventSearchParams) => {
  return getAllEventsService(params);
};

export const getUpcomingEventsService = async (params: EventSearchParams = {}) => {
  return getAllEventsService({ ...params, sort: 'date_asc', date: undefined });
};

export const getFeaturedEventsService = async (params: EventSearchParams = {}) => {
  return getAllEventsService({ ...params, size: Math.min(params.size ?? 6, 6) });
};

export const createEventService = async (data: CreateEventInput, userId?: number, userRole?: string) => {
  const [artists] = await pool.execute<ArtistRow[]>(
    'SELECT id FROM artists WHERE id = ?', [data.artistId]
  );
  if (artists.length === 0) throw new AppError('Artis tidak ditemukan', 404);

  let organizerId: number | null = null;
  let approvalStatus = 'APPROVED'; // Default to approved for ADMIN

  // Jika dibuat oleh ORGANIZER, tentukan organizer_id dan set approval_status ke PENDING
  if (userRole === 'ORGANIZER' && userId) {
    const [organizers] = await pool.execute<any>(
      'SELECT id FROM organizers WHERE user_id = ?', [userId]
    );
    if (organizers.length === 0) {
      throw new AppError('Profil organizer tidak ditemukan. Silakan buat profil organizer terlebih dahulu', 404);
    }
    organizerId = organizers[0].id;
    approvalStatus = 'PENDING'; // Organizer events need approval
  }

  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO events (title, description, location, event_date, image, sale_status, artist_id, organizer_id, approval_status)
     VALUES (?, ?, ?, ?, ?, 'OPEN', ?, ?, ?)`,
    [data.title, data.description ?? null, data.location,
     new Date(data.eventDate), data.image ?? null, data.artistId, organizerId, approvalStatus]
  );

  return getFullEvent(result.insertId);
};

export const updateEventService = async (id: number, data: UpdateEventInput, userId?: number, userRole?: string) => {
  const [existing] = await pool.execute<EventRow[]>(
    'SELECT id, organizer_id FROM events WHERE id = ?', [id]
  );
  if (existing.length === 0) throw new AppError('Event tidak ditemukan', 404);

  const event = existing[0];

  // Jika user adalah ORGANIZER, verifikasi bahwa event milik mereka
  if (userRole === 'ORGANIZER' && userId) {
    const [organizers] = await pool.execute<any>(
      'SELECT id FROM organizers WHERE user_id = ?', [userId]
    );
    if (organizers.length === 0 || organizers[0].id !== event.organizer_id) {
      throw new AppError('Akses ditolak. Anda hanya dapat mengedit event milik Anda sendiri', 403);
    }
  }

  if (data.artistId !== undefined) {
    const [artists] = await pool.execute<ArtistRow[]>(
      'SELECT id FROM artists WHERE id = ?', [data.artistId]
    );
    if (artists.length === 0) throw new AppError('Artis tidak ditemukan', 404);
  }

  const fields: string[] = [];
  const values: any[] = [];

  if (data.title !== undefined)     { fields.push('title = ?');      values.push(data.title); }
  if (data.description !== undefined){ fields.push('description = ?'); values.push(data.description); }
  if (data.location !== undefined)  { fields.push('location = ?');   values.push(data.location); }
  if (data.eventDate !== undefined) { fields.push('event_date = ?'); values.push(new Date(data.eventDate)); }
  if (data.image !== undefined)     { fields.push('image = ?');      values.push(data.image); }
  if (data.artistId !== undefined)  { fields.push('artist_id = ?'); values.push(data.artistId); }

  if (fields.length === 0) throw new AppError('Tidak ada data yang diperbarui', 400);

  values.push(id);
  await pool.execute(`UPDATE events SET ${fields.join(', ')} WHERE id = ?`, values);

  return getFullEvent(id);
};

export const deleteEventService = async (id: number, userId?: number, userRole?: string) => {
  const [existing] = await pool.execute<EventRow[]>(
    'SELECT id, organizer_id FROM events WHERE id = ?', [id]
  );
  if (existing.length === 0) throw new AppError('Event tidak ditemukan', 404);

  const event = existing[0];

  // Jika user adalah ORGANIZER, verifikasi bahwa event milik mereka
  if (userRole === 'ORGANIZER' && userId) {
    const [organizers] = await pool.execute<any>(
      'SELECT id FROM organizers WHERE user_id = ?', [userId]
    );
    if (organizers.length === 0 || organizers[0].id !== event.organizer_id) {
      throw new AppError('Akses ditolak. Anda hanya dapat menghapus event milik Anda sendiri', 403);
    }
  }

  await pool.execute('DELETE FROM events WHERE id = ?', [id]);
};

export const closeSaleService = async (id: number) => {
  const [existing] = await pool.execute<EventRow[]>(
    'SELECT id, title, sale_status FROM events WHERE id = ?', [id]
  );
  if (existing.length === 0) throw new AppError('Event tidak ditemukan', 404);
  if (existing[0].sale_status === 'CLOSED') throw new AppError('Penjualan event ini sudah ditutup', 400);

  await pool.execute('UPDATE events SET sale_status = ? WHERE id = ?', ['CLOSED', id]);

  const [rows] = await pool.execute<EventRow[]>(
    'SELECT id, title, sale_status, updated_at FROM events WHERE id = ?', [id]
  );
  return rows[0];
};
