import { ResultSetHeader } from 'mysql2';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import type { ArtistRow, EventRow } from '../types/db.types';
import type { CreateArtistInput, UpdateArtistInput } from '../schemas/artist.schema';
import { recordSystemLog } from './system-log.service';

export interface ActorInfo {
  userId?: number;
  email?: string;
  role?: string;
  ipAddress?: string;
}

export const getAllArtistsService = async () => {
  const [rows] = await pool.execute<ArtistRow[]>(
    `SELECT a.id, a.name, a.genre, a.description, a.image, a.created_at, a.updated_at,
            COUNT(e.id) AS event_count
     FROM artists a
     LEFT JOIN events e ON e.artist_id = a.id
     GROUP BY a.id
     ORDER BY a.created_at DESC, a.id DESC`
  );
  return rows;
};

export const getArtistByIdService = async (id: number) => {
  const [rows] = await pool.execute<ArtistRow[]>(
    'SELECT id, name, genre, description, image, created_at, updated_at FROM artists WHERE id = ?',
    [id]
  );
  if (rows.length === 0) throw new AppError('Artis tidak ditemukan', 404);

  const [events] = await pool.execute<EventRow[]>(
    `SELECT id, title, description, location, city, category, genre, event_date, image, sale_status, lifecycle_status
     FROM events
     WHERE artist_id = ?
     ORDER BY event_date ASC`,
    [id]
  );

  return { ...rows[0], events };
};

export const createArtistService = async (data: CreateArtistInput, actor?: ActorInfo) => {
  const [result] = await pool.execute<ResultSetHeader>(
    'INSERT INTO artists (name, genre, description, image) VALUES (?, ?, ?, ?)',
    [
      data.name,
      data.genre || null,
      data.description || null,
      data.image && data.image.trim() !== '' ? data.image.trim() : null,
    ]
  );

  const [rows] = await pool.execute<ArtistRow[]>(
    'SELECT id, name, genre, description, image, created_at, updated_at FROM artists WHERE id = ?',
    [result.insertId]
  );
  const artist = rows[0];

  await recordSystemLog({
    userId: actor?.userId,
    userEmail: actor?.email,
    userRole: actor?.role,
    action: 'CREATE_ARTIST',
    entityType: 'ARTIST',
    entityId: artist.id,
    description: `Menambahkan artist baru: ${artist.name}`,
    ipAddress: actor?.ipAddress,
  });

  return artist;
};

export const updateArtistService = async (id: number, data: UpdateArtistInput, actor?: ActorInfo) => {
  const [existing] = await pool.execute<ArtistRow[]>(
    'SELECT id, name FROM artists WHERE id = ?',
    [id]
  );
  if (existing.length === 0) throw new AppError('Artis tidak ditemukan', 404);

  const fields: string[] = [];
  const values: any[] = [];

  if (data.name !== undefined) {
    fields.push('name = ?');
    values.push(data.name);
  }
  if (data.genre !== undefined) {
    fields.push('genre = ?');
    values.push(data.genre || null);
  }
  if (data.description !== undefined) {
    fields.push('description = ?');
    values.push(data.description || null);
  }
  if (data.image !== undefined) {
    fields.push('image = ?');
    values.push(data.image && data.image.trim() !== '' ? data.image.trim() : null);
  }

  if (fields.length === 0) throw new AppError('Tidak ada data yang diperbarui', 400);

  values.push(id);
  await pool.execute(`UPDATE artists SET ${fields.join(', ')} WHERE id = ?`, values);

  const [rows] = await pool.execute<ArtistRow[]>(
    'SELECT id, name, genre, description, image, created_at, updated_at FROM artists WHERE id = ?',
    [id]
  );
  const artist = rows[0];

  await recordSystemLog({
    userId: actor?.userId,
    userEmail: actor?.email,
    userRole: actor?.role,
    action: 'UPDATE_ARTIST',
    entityType: 'ARTIST',
    entityId: artist.id,
    description: `Memperbarui data artist: ${artist.name}`,
    ipAddress: actor?.ipAddress,
  });

  return artist;
};

export const deleteArtistService = async (id: number, actor?: ActorInfo) => {
  const [existing] = await pool.execute<ArtistRow[]>(
    'SELECT id, name FROM artists WHERE id = ?',
    [id]
  );
  if (existing.length === 0) throw new AppError('Artis tidak ditemukan', 404);

  const [linkedEvents] = await pool.execute<any[]>(
    'SELECT COUNT(*) AS cnt FROM events WHERE artist_id = ?',
    [id]
  );
  if (Number(linkedEvents[0]?.cnt || 0) > 0) {
    throw new AppError('Artis tidak dapat dihapus karena masih memiliki event aktif. Hapus event terkait terlebih dahulu.', 400);
  }

  await pool.execute('DELETE FROM artists WHERE id = ?', [id]);

  await recordSystemLog({
    userId: actor?.userId,
    userEmail: actor?.email,
    userRole: actor?.role,
    action: 'DELETE_ARTIST',
    entityType: 'ARTIST',
    entityId: id,
    description: `Menghapus artist: ${existing[0].name}`,
    ipAddress: actor?.ipAddress,
  });
};
