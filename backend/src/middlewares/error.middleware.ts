import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';

export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorMiddleware = (
  err: Error,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void => {
  console.error('❌ Error:', err.message);

  // ─── Zod Validation Error ────────────────────────────────────────────────
  if (err instanceof ZodError) {
    res.status(422).json({
      success: false,
      message: 'Validasi gagal',
      errors: err.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    });
    return;
  }

  // ─── JWT Errors ──────────────────────────────────────────────────────────
  if (err instanceof TokenExpiredError) {
    res.status(401).json({ success: false, message: 'Token sudah kadaluarsa, silakan login kembali' });
    return;
  }

  if (err instanceof JsonWebTokenError) {
    res.status(401).json({ success: false, message: 'Token tidak valid' });
    return;
  }

  // ─── MySQL2 Errors ───────────────────────────────────────────────────────
  const mysqlErr = err as { code?: string; errno?: number };

  if (mysqlErr.code === 'ER_DUP_ENTRY') {
    res.status(409).json({ success: false, message: 'Data sudah ada, terjadi duplikasi' });
    return;
  }

  if (mysqlErr.code === 'ER_ROW_IS_REFERENCED_2') {
    res.status(400).json({ success: false, message: 'Data tidak dapat dihapus karena masih digunakan' });
    return;
  }

  if (mysqlErr.code === 'ER_NO_REFERENCED_ROW_2') {
    res.status(400).json({ success: false, message: 'Referensi data tidak ditemukan' });
    return;
  }

  // ─── Custom AppError ─────────────────────────────────────────────────────
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ success: false, message: err.message });
    return;
  }

  // ─── Unhandled Error ─────────────────────────────────────────────────────
  res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server' });
};
