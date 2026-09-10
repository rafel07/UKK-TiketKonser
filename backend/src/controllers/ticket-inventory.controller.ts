import { Request, Response, NextFunction } from 'express';
import {
  createTicketTypeService,
  getEventTicketsService,
  checkTicketAvailabilityService,
  getEventTicketSummaryService,
  isEventSoldOutService,
} from '../services/ticket-inventory.service';
import { sendSuccess, sendCreated } from '../utils/response';

// ────────────────────────────────────────────────────────────────
// TICKET TYPE MANAGEMENT
// ────────────────────────────────────────────────────────────────

export const createTicketType = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { eventId } = req.params;
    const ticket = await createTicketTypeService(parseInt(eventId), req.body);
    sendCreated(res, 'Ticket type berhasil dibuat', ticket);
  } catch (error) {
    next(error);
  }
};

export const getEventTickets = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { eventId } = req.params;
    const tickets = await getEventTicketsService(parseInt(eventId));
    sendSuccess(res, 'Daftar ticket type berhasil diambil', tickets);
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────────────────────
// AVAILABILITY CHECK
// ────────────────────────────────────────────────────────────────

export const checkTicketAvailability = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { ticketTypeId } = req.params;
    const { quantity } = req.query;

    const availability = await checkTicketAvailabilityService(
      parseInt(ticketTypeId),
      parseInt(quantity as string)
    );
    sendSuccess(res, 'Ketersediaan ticket berhasil diverifikasi', availability);
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────────────────────
// INVENTORY SUMMARY
// ────────────────────────────────────────────────────────────────

export const getEventTicketSummary = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { eventId } = req.params;
    const summary = await getEventTicketSummaryService(parseInt(eventId));
    sendSuccess(res, 'Ringkasan inventory ticket berhasil diambil', summary);
  } catch (error) {
    next(error);
  }
};

export const checkEventSoldOut = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { eventId } = req.params;
    const isSoldOut = await isEventSoldOutService(parseInt(eventId));
    sendSuccess(res, 'Status sold out berhasil diverifikasi', {
      is_sold_out: isSoldOut,
    });
  } catch (error) {
    next(error);
  }
};
