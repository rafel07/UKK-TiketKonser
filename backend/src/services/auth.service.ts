import { ResultSetHeader } from 'mysql2';
import bcrypt from 'bcryptjs';
import pool from '../config/database';
import { signToken } from '../utils/jwt';
import { AppError } from '../middlewares/error.middleware';
import type { UserRow } from '../types/db.types';
import type { RegisterInput, LoginInput, UpdateProfileInput } from '../schemas/auth.schema';
import { recordSystemLog } from './system-log.service';

export const normalizeRole = (role: string): 'SUPERADMIN' | 'ADMIN' | 'USER' => {
  const upper = (role || '').toUpperCase();
  if (upper === 'SUPERADMIN') return 'SUPERADMIN';
  if (upper === 'ADMIN') return 'ADMIN';
  return 'USER';
};

export const registerService = async (data: RegisterInput, ipAddress?: string) => {
  const [existing] = await pool.execute<UserRow[]>(
    'SELECT id FROM users WHERE email = ?',
    [data.email]
  );
  if (existing.length > 0) throw new AppError('Email sudah terdaftar', 409);

  const hashedPassword = await bcrypt.hash(data.password, 12);

  try {
    const [result] = await pool.execute<ResultSetHeader>(
      'INSERT INTO users (name, email, password, phone, role, is_active, is_verified) VALUES (?, ?, ?, ?, ?, TRUE, TRUE)',
      [data.name, data.email, hashedPassword, data.phone ?? null, 'USER']
    );

    const [rows] = await pool.execute<UserRow[]>(
      'SELECT id, name, email, phone, role, is_active, created_at FROM users WHERE id = ?',
      [result.insertId]
    );

    const user = rows[0];
    await recordSystemLog({
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userRole: 'USER',
      action: 'REGISTER',
      entityType: 'AUTH',
      entityId: user.id,
      description: `Pembeli baru mendaftar: ${user.name} (${user.email})`,
      ipAddress,
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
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

export const loginService = async (data: LoginInput, ipAddress?: string) => {
  const [rows] = await pool.execute<UserRow[]>(
    'SELECT id, name, email, phone, password, role, is_active FROM users WHERE email = ?',
    [data.email]
  );

  if (rows.length === 0) throw new AppError('Email atau password salah', 401);

  const user = rows[0];
  if (!user.is_active) {
    throw new AppError('Akun Anda sedang dinonaktifkan oleh Superadmin', 403);
  }

  const isValid = await bcrypt.compare(data.password, user.password);
  if (!isValid) throw new AppError('Email atau password salah', 401);

  const normalizedRole = normalizeRole(user.role);
  const token = signToken({ userId: user.id, email: user.email, role: normalizedRole });

  await recordSystemLog({
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    userRole: normalizedRole,
    action: 'LOGIN',
    entityType: 'AUTH',
    entityId: user.id,
    description: `${normalizedRole} login ke sistem: ${user.email}`,
    ipAddress,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: normalizedRole,
    },
  };
};

export const getMeService = async (userId: number) => {
  const [rows] = await pool.execute<UserRow[]>(
    'SELECT id, name, email, phone, role, is_active, created_at FROM users WHERE id = ?',
    [userId]
  );
  if (rows.length === 0) throw new AppError('User tidak ditemukan', 404);
  const user = rows[0];
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: normalizeRole(user.role),
    is_active: Boolean(user.is_active),
    created_at: user.created_at,
  };
};

export const updateProfileService = async (userId: number, data: UpdateProfileInput) => {
  const fields: string[] = [];
  const values: any[] = [];

  if (data.name !== undefined) {
    fields.push('name = ?');
    values.push(data.name);
  }
  if (data.phone !== undefined) {
    fields.push('phone = ?');
    values.push(data.phone);
  }

  if (fields.length > 0) {
    values.push(userId);
    await pool.execute(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
  }

  return getMeService(userId);
};
