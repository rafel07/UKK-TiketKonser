import { Request, Response, NextFunction } from 'express';
import {
  getOrganizerByUserIdService,
  getOrganizerProfileService,
  createOrganizerService,
  updateOrganizerService,
  getOrganizerEventsService,
  getEventAnalyticsService,
} from '../services/organizer.service';
import { sendSuccess, sendCreated } from '../utils/response';
import { AppError } from '../middlewares/error.middleware';

// POST /api/organizers — Create organizer profile
export const createOrganizerProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizer = await createOrganizerService(req.user!.userId, req.body);
    sendCreated(res, 'Profil organizer berhasil dibuat', organizer);
  } catch (error) {
    next(error);
  }
};

// GET /api/organizers/profile — Get current organizer profile
export const getOrganizerProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizer = await getOrganizerByUserIdService(req.user!.userId);
    if (!organizer) {
      return next(new AppError('Profil organizer tidak ditemukan', 404));
    }

    const profile = await getOrganizerProfileService(organizer.id);
    sendSuccess(res, 'Profil organizer berhasil diambil', profile);
  } catch (error) {
    next(error);
  }
};

// PUT /api/organizers/profile — Update organizer profile
export const updateOrganizerProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizer = await getOrganizerByUserIdService(req.user!.userId);
    if (!organizer) {
      return next(new AppError('Profil organizer tidak ditemukan', 404));
    }

    const updated = await updateOrganizerService(organizer.id, req.body);
    sendSuccess(res, 'Profil organizer berhasil diubah', updated);
  } catch (error) {
    next(error);
  }
};

// GET /api/organizers/events — Get organizer's events
export const getOrganizerEvents = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const organizer = await getOrganizerByUserIdService(req.user!.userId);
    if (!organizer) {
      return next(new AppError('Profil organizer tidak ditemukan', 404));
    }

    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const events = await getOrganizerEventsService(organizer.id, status);

    sendSuccess(res, 'Daftar event organizer berhasil diambil', events);
  } catch (error) {
    next(error);
  }
};

// GET /api/organizers/events/:eventId/analytics — Get event analytics
export const getEventAnalytics = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const eventId = parseInt(req.params.eventId, 10);
    if (isNaN(eventId)) {
      return next(new AppError('Event ID tidak valid', 400));
    }

    const organizer = await getOrganizerByUserIdService(req.user!.userId);
    if (!organizer) {
      return next(new AppError('Profil organizer tidak ditemukan', 404));
    }

    const analytics = await getEventAnalyticsService(eventId, organizer.id);
    sendSuccess(res, 'Analytics event berhasil diambil', analytics);
  } catch (error) {
    next(error);
  }
};
