import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middlewares/error.middleware';
import {
  scanAndRedeemTicketAtomicService,
  getEventScanLogsService,
  getEventCheckInStatsService,
} from '../services/checkin.service';
import { sendSuccess } from '../utils/response';

// POST /api/checkins/checkin (and /scan, /validate) — Atomic QR Scan by PETUGAS
export const performCheckIn = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { qr_token } = req.body;
    const staffId = req.user?.userId;

    if (!qr_token || typeof qr_token !== 'string' || qr_token.trim().length < 10) {
      return next(new AppError('QR token tidak valid atau kosong', 400));
    }
    if (!staffId) {
      return next(new AppError('Petugas tidak terautentikasi', 401));
    }

    const scanResult = await scanAndRedeemTicketAtomicService(qr_token, staffId);
    const statusCode = scanResult.valid ? 200 : 409;

    res.status(statusCode).json({
      success: scanResult.valid,
      result: scanResult.result,
      message: scanResult.message,
      data: scanResult.ticket || null,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/checkins/events/:eventId/history
export const getCheckInHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const eventId = parseInt(req.params.eventId, 10);
    if (isNaN(eventId)) {
      return next(new AppError('Event ID tidak valid', 400));
    }

    const logs = await getEventScanLogsService(eventId, Number(req.query.limit) || 100);
    sendSuccess(res, 'Riwayat scan berhasil diambil', logs);
  } catch (error) {
    next(error);
  }
};

// GET /api/checkins/events/:eventId/stats
export const getCheckInStats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const eventId = parseInt(req.params.eventId, 10);
    if (isNaN(eventId)) {
      return next(new AppError('Event ID tidak valid', 400));
    }

    const stats = await getEventCheckInStatsService(eventId);
    sendSuccess(res, 'Statistik check-in berhasil diambil', stats);
  } catch (error) {
    next(error);
  }
};
