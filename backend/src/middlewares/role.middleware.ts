import { Request, Response, NextFunction } from 'express';
import { AppError } from './error.middleware';

export const normalizeRoleName = (r: string): 'SUPERADMIN' | 'ADMIN' | 'USER' => {
  const upper = (r || '').toUpperCase();
  if (upper === 'SUPERADMIN') return 'SUPERADMIN';
  if (upper === 'ADMIN') return 'ADMIN';
  return 'USER';
};

export const authorize = (...roles: string[]) => {
  const allowedNormalized = roles.map(normalizeRoleName);

  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Tidak terautentikasi', 401));
    }

    const userRole = normalizeRoleName(req.user.role);

    if (userRole === 'SUPERADMIN') {
      if (allowedNormalized.includes('SUPERADMIN') || allowedNormalized.includes('ADMIN')) {
        return next();
      }
    }

    if (!allowedNormalized.includes(userRole)) {
      return next(
        new AppError(
          `Akses ditolak (403 Forbidden). Halaman/fitur ini hanya untuk: ${allowedNormalized.join(', ')}`,
          403
        )
      );
    }

    next();
  };
};
