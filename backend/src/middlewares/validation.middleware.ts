import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

/**
 * Middleware validasi Zod untuk request body.
 * Jika validasi gagal, error akan diteruskan ke errorMiddleware (status 422).
 */
export const validate = (schema: ZodSchema) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      next(error); // ZodError akan ditangkap di errorMiddleware
    }
  };
};
