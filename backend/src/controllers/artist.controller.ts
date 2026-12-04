import { Request, Response, NextFunction } from 'express';
import {
  getAllArtistsService,
  getArtistByIdService,
  createArtistService,
  updateArtistService,
  deleteArtistService,
} from '../services/artist.service';
import { sendSuccess, sendCreated } from '../utils/response';

export const getAllArtists = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const artists = await getAllArtistsService();
    sendSuccess(res, 'Daftar artis berhasil diambil', artists);
  } catch (error) {
    next(error);
  }
};

export const getArtistById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, message: 'ID artis tidak valid' });
      return;
    }
    const artist = await getArtistByIdService(id);
    sendSuccess(res, 'Detail artis berhasil diambil', artist);
  } catch (error) {
    next(error);
  }
};

export const createArtist = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const artist = await createArtistService(req.body, {
      userId: req.user?.userId,
      email: req.user?.email,
      role: req.user?.role,
      ipAddress: req.ip,
    });
    sendCreated(res, 'Artis berhasil ditambahkan', artist);
  } catch (error) {
    next(error);
  }
};

export const updateArtist = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, message: 'ID artis tidak valid' });
      return;
    }
    const artist = await updateArtistService(id, req.body, {
      userId: req.user?.userId,
      email: req.user?.email,
      role: req.user?.role,
      ipAddress: req.ip,
    });
    sendSuccess(res, 'Artis berhasil diperbarui', artist);
  } catch (error) {
    next(error);
  }
};

export const deleteArtist = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, message: 'ID artis tidak valid' });
      return;
    }
    await deleteArtistService(id, {
      userId: req.user?.userId,
      email: req.user?.email,
      role: req.user?.role,
      ipAddress: req.ip,
    });
    sendSuccess(res, 'Artis berhasil dihapus');
  } catch (error) {
    next(error);
  }
};
