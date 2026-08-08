import { Request, Response, NextFunction } from 'express';
import {
  getAllEventsService,
  getEventByIdService,
  createEventService,
  updateEventService,
  deleteEventService,
  closeSaleService,
} from '../services/event.service';
import { sendSuccess, sendCreated } from '../utils/response';

const parseId = (param: string): number | null => {
  const id = parseInt(param, 10);
  return isNaN(id) ? null : id;
};

export const getAllEvents = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const events = await getAllEventsService();
    sendSuccess(res, 'Daftar event berhasil diambil', events);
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
    if (!id) { res.status(400).json({ success: false, message: 'ID event tidak valid' }); return; }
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
    const event = await createEventService(req.body);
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
    if (!id) { res.status(400).json({ success: false, message: 'ID event tidak valid' }); return; }
    const event = await updateEventService(id, req.body);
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
    if (!id) { res.status(400).json({ success: false, message: 'ID event tidak valid' }); return; }
    await deleteEventService(id);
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
    if (!id) { res.status(400).json({ success: false, message: 'ID event tidak valid' }); return; }
    const event = await closeSaleService(id);
    sendSuccess(res, 'Penjualan tiket berhasil ditutup', event);
  } catch (error) {
    next(error);
  }
};
