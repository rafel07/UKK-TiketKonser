import { Request, Response, NextFunction } from 'express';
import { registerService, loginService, getMeService } from '../services/auth.service';
import { sendSuccess, sendCreated } from '../utils/response';

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await registerService(req.body);
    sendCreated(res, 'Registrasi berhasil', user);
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await loginService(req.body);
    sendSuccess(res, 'Login berhasil', result);
  } catch (error) {
    next(error);
  }
};

export const getMe = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await getMeService(req.user!.userId);
    sendSuccess(res, 'Data profil berhasil diambil', user);
  } catch (error) {
    next(error);
  }
};

// JWT is stateless; the client removes its token after receiving this response.
export const logout = async (
  _req: Request,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  sendSuccess(res, 'Logout berhasil');
};
