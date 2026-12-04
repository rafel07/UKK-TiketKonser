import { Request, Response, NextFunction } from 'express';
import {
  getAllEventsService,
  getEventByIdService,
  createEventService,
  updateEventService,
  deleteEventService,
  closeSaleService,
  searchEventsService,
  getUpcomingEventsService,
  getFeaturedEventsService,
} from '../services/event.service';
import { sendSuccess, sendCreated } from '../utils/response';

const parseId = (param: string): number | null => {
  const id = parseInt(param, 10);
  return isNaN(id) ? null : id;
};

export const getAllEvents = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const events = await getAllEventsService({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      city: typeof req.query.city === 'string' ? req.query.city : undefined,
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      genre: typeof req.query.genre === 'string' ? req.query.genre : undefined,
      artistId: req.query.artistId ? parseInt(String(req.query.artistId), 10) : undefined,
      saleStatus: typeof req.query.saleStatus === 'string' ? req.query.saleStatus : undefined,
      date: typeof req.query.date === 'string' ? req.query.date : undefined,
      sort: typeof req.query.sort === 'string' ? req.query.sort : undefined,
      page: Number(req.query.page) || 1,
      size: Number(req.query.size) || 50,
    });
    sendSuccess(res, 'Daftar event berhasil diambil', events);
  } catch (error) {
    next(error);
  }
};

export const searchEvents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const query = typeof req.query.q === 'string' ? req.query.q : undefined;
    const events = await searchEventsService({ search: query, page: Number(req.query.page) || 1 });
    sendSuccess(res, 'Hasil pencarian event berhasil diambil', events);
  } catch (error) {
    next(error);
  }
};

export const getUpcomingEvents = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    sendSuccess(res, 'Event mendatang berhasil diambil', await getUpcomingEventsService());
  } catch (error) {
    next(error);
  }
};

export const getFeaturedEvents = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    sendSuccess(res, 'Event pilihan berhasil diambil', await getFeaturedEventsService());
  } catch (error) {
    next(error);
  }
};

export const getEventById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ success: false, message: 'ID event tidak valid' });
      return;
    }
    const event = await getEventByIdService(id);
    sendSuccess(res, 'Detail event berhasil diambil', event);
  } catch (error) {
    next(error);
  }
};

export const createEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const event = await createEventService(req.body, {
      userId: req.user?.userId,
      email: req.user?.email,
      role: req.user?.role,
      ipAddress: req.ip,
    });
    sendCreated(res, 'Event berhasil dibuat', event);
  } catch (error) {
    next(error);
  }
};

export const updateEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ success: false, message: 'ID event tidak valid' });
      return;
    }
    const event = await updateEventService(id, req.body, {
      userId: req.user?.userId,
      email: req.user?.email,
      role: req.user?.role,
      ipAddress: req.ip,
    });
    sendSuccess(res, 'Event berhasil diperbarui', event);
  } catch (error) {
    next(error);
  }
};

export const deleteEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ success: false, message: 'ID event tidak valid' });
      return;
    }
    await deleteEventService(id, {
      userId: req.user?.userId,
      email: req.user?.email,
      role: req.user?.role,
      ipAddress: req.ip,
    });
    sendSuccess(res, 'Event berhasil dihapus');
  } catch (error) {
    next(error);
  }
};

export const closeSale = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ success: false, message: 'ID event tidak valid' });
      return;
    }
    const event = await closeSaleService(id, {
      userId: req.user?.userId,
      email: req.user?.email,
      role: req.user?.role,
      ipAddress: req.ip,
    });
    sendSuccess(res, 'Status penjualan tiket berhasil diperbarui', event);
  } catch (error) {
    next(error);
  }
};
