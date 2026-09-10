import { Request, Response, NextFunction } from 'express';
import {
  createVenueSectionService,
  getEventSectionsService,
  getAvailableSeatsService,
  holdSeatService,
  releaseSeatService,
  confirmSeatPurchaseService,
} from '../services/venue.service';
import { sendSuccess, sendCreated } from '../utils/response';

// ────────────────────────────────────────────────────────────────
// VENUE SECTIONS
// ────────────────────────────────────────────────────────────────

export const createVenueSection = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { eventId, venueId } = req.params;
    const section = await createVenueSectionService(
      parseInt(eventId),
      parseInt(venueId),
      req.body
    );
    sendCreated(res, 'Section venue berhasil dibuat', section);
  } catch (error) {
    next(error);
  }
};

export const getEventSections = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { eventId } = req.params;
    const sections = await getEventSectionsService(parseInt(eventId));
    sendSuccess(res, 'Daftar section berhasil diambil', sections);
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────────────────────
// SEATS
// ────────────────────────────────────────────────────────────────

export const getAvailableSeats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { sectionId, eventId } = req.params;
    const seats = await getAvailableSeatsService(
      parseInt(sectionId),
      parseInt(eventId)
    );
    sendSuccess(res, 'Daftar kursi tersedia berhasil diambil', seats);
  } catch (error) {
    next(error);
  }
};

export const holdSeat = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { seatId } = req.params;
    const { orderId, holdMinutes } = req.body;

    await holdSeatService(parseInt(seatId), orderId, holdMinutes || 10);
    sendSuccess(res, 'Kursi berhasil dipesan sementara');
  } catch (error) {
    next(error);
  }
};

export const releaseSeat = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { seatId } = req.params;
    await releaseSeatService(parseInt(seatId));
    sendSuccess(res, 'Kursi berhasil dilepaskan');
  } catch (error) {
    next(error);
  }
};

export const confirmSeatPurchase = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { seatId } = req.params;
    const { orderId } = req.body;

    await confirmSeatPurchaseService(parseInt(seatId), orderId);
    sendSuccess(res, 'Pembelian kursi berhasil dikonfirmasi');
  } catch (error) {
    next(error);
  }
};
