import { ResultSetHeader } from 'mysql2';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import type { ArtistRow, EventRow } from '../types/db.types';
import type { CreateArtistInput, UpdateArtistInput } from '../schemas/artist.schema';

export const getAllArtistsService = async () => {
  const [rows] = await pool.execute<ArtistRow[]>(
    'SELECT id, name, description, image, created_at FROM artists ORDER BY name ASC'
  );
  return rows;
};

export const getArtistByIdService = async (id: number) => {
  const [rows] = await pool.execute<ArtistRow[]>(
    'SELECT id, name, description, image, created_at, updated_at FROM artists WHERE id = ?',
    [id]
  );
  if (rows.length === 0) throw new AppError('Artis tidak ditemukan', 404);

  const [events] = await pool.execute<EventRow[]>(
    'SELECT id, title, event_date, location, sale_status FROM events WHERE artist_id = ? ORDER BY event_date ASC',
    [id]
  );

  return { ...rows[0], events };
};

export const createArtistService = async (data: CreateArtistInput) => {
  const [result] = await pool.execute<ResultSetHeader>(
    'INSERT INTO artists (name, description, image) VALUES (?, ?, ?)',
    [data.name, data.description ?? null, data.image ?? null]
  );

  const [rows] = await pool.execute<ArtistRow[]>(
    'SELECT id, name, description, image, created_at FROM artists WHERE id = ?',
    [result.insertId]
  );
  return rows[0];
};

export const updateArtistService = async (id: number, data: UpdateArtistInput) => {
  const [existing] = await pool.execute<ArtistRow[]>(
    'SELECT id FROM artists WHERE id = ?', [id]
  );
  if (existing.length === 0) throw new AppError('Artis tidak ditemukan', 404);

  const fields: string[] = [];
  const values: any[] = [];

  if (data.name !== undefined)        { fields.push('name = ?');        values.push(data.name); }
  if (data.description !== undefined) { fields.push('description = ?'); values.push(data.description); }
  if (data.image !== undefined)       { fields.push('image = ?');       values.push(data.image); }

  if (fields.length === 0) throw new AppError('Tidak ada data yang diperbarui', 400);

  values.push(id);
  await pool.execute(`UPDATE artists SET ${fields.join(', ')} WHERE id = ?`, values);

  const [rows] = await pool.execute<ArtistRow[]>(
    'SELECT id, name, description, image, updated_at FROM artists WHERE id = ?', [id]
  );
  return rows[0];
};

export const deleteArtistService = async (id: number) => {
  const [existing] = await pool.execute<ArtistRow[]>(
    'SELECT id FROM artists WHERE id = ?', [id]
  );
  if (existing.length === 0) throw new AppError('Artis tidak ditemukan', 404);
  await pool.execute('DELETE FROM artists WHERE id = ?', [id]);
};
