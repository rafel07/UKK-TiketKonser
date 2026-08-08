import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayloadData } from '../utils/jwt';
import { AppError } from './error.middleware';

// Extend Express Request agar bisa menyimpan data user dari JWT
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayloadData;
    }
  }
}

export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Token tidak ditemukan, silakan login terlebih dahulu', 401);
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyToken(token);
    req.user = payload;

    next();
  } catch (error) {
    next(error);
  }
};
