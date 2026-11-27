import { ResultSetHeader } from 'mysql2';
import bcrypt from 'bcryptjs';
import pool from '../config/database';
import { signToken } from '../utils/jwt';
import { AppError } from '../middlewares/error.middleware';
import type { UserRow } from '../types/db.types';
import type { RegisterInput, LoginInput } from '../schemas/auth.schema';

export const normalizeRole = (role: string): 'USER' | 'PETUGAS' | 'ADMIN' => {
  const upper = (role || '').toUpperCase();
  if (upper === 'ADMIN') return 'ADMIN';
  if (upper === 'PETUGAS' || upper === 'STAFF') return 'PETUGAS';
  return 'USER';
};

export const registerService = async (data: RegisterInput) => {
  // Cek duplikat email
  const [existing] = await pool.execute<UserRow[]>(
    'SELECT id FROM users WHERE email = ?',
    [data.email]
  );
  if (existing.length > 0) throw new AppError('Email sudah terdaftar', 409);

  const hashedPassword = await bcrypt.hash(data.password, 12);

  // Role selalu USER (atau fallback CUSTOMER jika schema lama)
  let insertRole = 'CUSTOMER';
  try {
    const [result] = await pool.execute<ResultSetHeader>(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [data.name, data.email, hashedPassword, insertRole]
    );

    const [rows] = await pool.execute<UserRow[]>(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [result.insertId]
    );

    const user = rows[0];
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: normalizeRole(user.role),
      created_at: user.created_at,
    };
  } catch (err) {
    if ((err as { code?: string }).code === 'ER_DUP_ENTRY') {
      throw new AppError('Email sudah terdaftar', 409);
    }
    throw err;
  }
};

export const loginService = async (data: LoginInput) => {
  const [rows] = await pool.execute<UserRow[]>(
    'SELECT id, name, email, password, role FROM users WHERE email = ?',
    [data.email]
  );

  if (rows.length === 0) throw new AppError('Email atau password salah', 401);

  const user = rows[0];
  const isValid = await bcrypt.compare(data.password, user.password);
  if (!isValid) throw new AppError('Email atau password salah', 401);

  const normalizedRole = normalizeRole(user.role);
  const token = signToken({ userId: user.id, email: user.email, role: normalizedRole });

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: normalizedRole },
  };
};

export const getMeService = async (userId: number) => {
  const [rows] = await pool.execute<UserRow[]>(
    'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
    [userId]
  );
  if (rows.length === 0) throw new AppError('User tidak ditemukan', 404);
  const user = rows[0];
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: normalizeRole(user.role),
    created_at: user.created_at,
  };
};
