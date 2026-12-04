import { Request, Response, NextFunction } from 'express';
import {
  getAllCategoriesService,
  getCategoryByIdService,
  createCategoryService,
  updateCategoryService,
  deleteCategoryService,
} from '../services/category.service';
import { sendSuccess, sendCreated } from '../utils/response';

const parseId = (param: string): number | null => {
  const id = parseInt(param, 10);
  return isNaN(id) ? null : id;
};

export const getAllCategories = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const eventId = req.query.eventId ? parseInt(req.query.eventId as string, 10) : undefined;
    const categories = await getAllCategoriesService(eventId);
    sendSuccess(res, 'Daftar kategori tiket berhasil diambil', categories);
  } catch (error) {
    next(error);
  }
};

export const getCategoryById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ success: false, message: 'ID kategori tidak valid' });
      return;
    }
    const category = await getCategoryByIdService(id);
    sendSuccess(res, 'Detail kategori tiket berhasil diambil', category);
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const category = await createCategoryService(req.body, {
      userId: req.user?.userId,
      email: req.user?.email,
      role: req.user?.role,
      ipAddress: req.ip,
    });
    sendCreated(res, 'Kategori tiket berhasil dibuat', category);
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ success: false, message: 'ID kategori tidak valid' });
      return;
    }
    const category = await updateCategoryService(id, req.body, {
      userId: req.user?.userId,
      email: req.user?.email,
      role: req.user?.role,
      ipAddress: req.ip,
    });
    sendSuccess(res, 'Kategori tiket berhasil diperbarui', category);
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ success: false, message: 'ID kategori tidak valid' });
      return;
    }
    await deleteCategoryService(id, {
      userId: req.user?.userId,
      email: req.user?.email,
      role: req.user?.role,
      ipAddress: req.ip,
    });
    sendSuccess(res, 'Kategori tiket berhasil dihapus');
  } catch (error) {
    next(error);
  }
};
