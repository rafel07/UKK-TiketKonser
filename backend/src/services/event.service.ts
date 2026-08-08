import { ResultSetHeader } from 'mysql2';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import type { EventRow, TicketCategoryRow, ArtistRow } from '../types/db.types';
import type { CreateEventInput, UpdateEventInput } from '../schemas/event.schema';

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

export const getAllEventsService = async () => {
  const [events] = await pool.execute<EventRow[]>(
    `SELECT e.id, e.title, e.description, e.location, e.event_date,
            e.image, e.sale_status, e.artist_id, e.created_at,
            a.name AS artist_name, a.image AS artist_image
     FROM events e
     JOIN artists a ON e.artist_id = a.id
     ORDER BY e.event_date ASC`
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

export const createEventService = async (data: CreateEventInput) => {
  const [artists] = await pool.execute<ArtistRow[]>(
    'SELECT id FROM artists WHERE id = ?', [data.artistId]
  );
  if (artists.length === 0) throw new AppError('Artis tidak ditemukan', 404);

  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO events (title, description, location, event_date, image, sale_status, artist_id)
     VALUES (?, ?, ?, ?, ?, 'OPEN', ?)`,
    [data.title, data.description ?? null, data.location,
     new Date(data.eventDate), data.image ?? null, data.artistId]
  );

  return getFullEvent(result.insertId);
};

export const updateEventService = async (id: number, data: UpdateEventInput) => {
  const [existing] = await pool.execute<EventRow[]>(
    'SELECT id FROM events WHERE id = ?', [id]
  );
  if (existing.length === 0) throw new AppError('Event tidak ditemukan', 404);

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

export const deleteEventService = async (id: number) => {
  const [existing] = await pool.execute<EventRow[]>(
    'SELECT id FROM events WHERE id = ?', [id]
  );
  if (existing.length === 0) throw new AppError('Event tidak ditemukan', 404);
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
