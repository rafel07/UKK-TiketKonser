import { Request, Response, NextFunction } from 'express';
import { AppError } from './error.middleware';
import pool from '../config/database';

// Map alias role agar kompatibel
const normalizeRoleName = (r: string): string => {
  const upper = (r || '').toUpperCase();
  if (upper === 'CUSTOMER' || upper === 'USER') return 'USER';
  if (upper === 'STAFF' || upper === 'PETUGAS') return 'PETUGAS';
  if (upper === 'ADMIN') return 'ADMIN';
  return upper;
};

/**
 * Middleware untuk membatasi akses berdasarkan role.
 * Mendukung USER, PETUGAS, ADMIN serta alias CUSTOMER, STAFF.
 */
export const authorize = (...roles: string[]) => {
  const allowedNormalized = roles.map(normalizeRoleName);

  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Tidak terautentikasi', 401));
    }

    const userRole = normalizeRoleName(req.user.role);

    // ADMIN utama selalu memiliki akses penuh ke seluruh endpoint
    if (userRole === 'ADMIN') {
      return next();
    }

    if (!allowedNormalized.includes(userRole)) {
      return next(
        new AppError(
          `Akses ditolak (403 Forbidden). Endpoint ini hanya untuk: ${roles.join(', ')}`,
          403
        )
      );
    }

    next();
  };
};

/**
 * Middleware untuk memverifikasi penugasan PETUGAS ke event.
 * ADMIN selalu diizinkan. PETUGAS hanya diizinkan jika eventId terdaftar di staff_assignments.
 */
export const requireEventStaffAccess = (eventIdParamKey: string = 'eventId') => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        return next(new AppError('Tidak terautentikasi', 401));
      }

      const role = normalizeRoleName(req.user.role);
      if (role === 'ADMIN') {
        return next(); // Admin always has full access
      }

      if (role !== 'PETUGAS') {
        return next(new AppError('Akses ditolak. Hanya untuk petugas atau admin', 403));
      }

      const rawEventId = req.params[eventIdParamKey] || req.body[eventIdParamKey] || req.query[eventIdParamKey];
      const eventId = parseInt(rawEventId, 10);

      if (!eventId || isNaN(eventId)) {
        return next(new AppError('Event ID tidak valid', 400));
      }

      // Check assignment in database
      const [rows] = await pool.execute<any[]>(
        'SELECT id FROM staff_assignments WHERE staff_id = ? AND event_id = ? AND is_active = TRUE',
        [req.user.userId, eventId]
      );

      if (rows.length === 0) {
        return next(new AppError('403 Forbidden: Anda tidak ditugaskan pada event ini', 403));
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

