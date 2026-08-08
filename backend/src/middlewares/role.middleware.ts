import { Request, Response, NextFunction } from 'express';
import { AppError } from './error.middleware';

/**
 * Middleware untuk membatasi akses berdasarkan role.
 * Harus digunakan SETELAH authenticate middleware.
 *
 * Contoh: authorize('ADMIN') atau authorize('ADMIN', 'CUSTOMER')
 */
export const authorize = (...roles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Tidak terautentikasi', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Akses ditolak. Endpoint ini hanya untuk: ${roles.join(', ')}`,
          403
        )
      );
    }

    next();
  };
};
