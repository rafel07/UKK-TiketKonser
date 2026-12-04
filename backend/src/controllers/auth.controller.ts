import { Request, Response, NextFunction } from 'express';
import { registerService, loginService, getMeService, updateProfileService } from '../services/auth.service';
import { sendSuccess, sendCreated } from '../utils/response';

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await registerService(req.body, req.ip);
    sendCreated(res, 'Registrasi berhasil, silakan login', user);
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
    const result = await loginService(req.body, req.ip);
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

export const updateMe = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await updateProfileService(req.user!.userId, req.body);
    sendSuccess(res, 'Profil berhasil diperbarui', user);
  } catch (error) {
    next(error);
  }
};

export const logout = async (
  _req: Request,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  sendSuccess(res, 'Logout berhasil');
};
