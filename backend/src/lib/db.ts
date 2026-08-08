import pool from '../config/database';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

/**
 * Wrapper query untuk mempermudah eksekusi SQL.
 * Mengembalikan array of rows.
 */
export const query = async <T extends RowDataPacket>(
  sql: string,
  params?: any[]
): Promise<T[]> => {
  const [rows] = await pool.execute<T[]>(sql, params);
  return rows;
};

/**
 * Wrapper query untuk mengambil satu baris pertama saja.
 * Jika tidak ditemukan, mengembalikan null.
 */
export const queryOne = async <T extends RowDataPacket>(
  sql: string,
  params?: any[]
): Promise<T | null> => {
  const [rows] = await pool.execute<T[]>(sql, params);
  return rows.length > 0 ? rows[0] : null;
};

/**
 * Wrapper untuk eksekusi INSERT, UPDATE, atau DELETE.
 * Mengembalikan info seperti insertId atau affectedRows.
 */
export const execute = async (
  sql: string,
  params?: any[]
): Promise<ResultSetHeader> => {
  const [result] = await pool.execute<ResultSetHeader>(sql, params);
  return result;
};

/**
 * Wrapper untuk menjalankan transaksi MySQL secara aman.
 * Menerima callback yang menerima objek connection yang harus digunakan.
 */
export const transaction = async <T>(
  callback: (conn: any) => Promise<T>
): Promise<T> => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await callback(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};
