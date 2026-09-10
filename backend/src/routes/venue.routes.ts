import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validation.middleware';
import {
  createVenueSection,
  getEventSections,
  getAvailableSeats,
  holdSeat,
  releaseSeat,
  confirmSeatPurchase,
} from '../controllers/venue.controller';

const router = Router();

// ────────────────────────────────────────────────────────────────
// VENUE SECTIONS (Admin only)
// ────────────────────────────────────────────────────────────────

// POST /api/venues/events/:eventId/sections
router.post(
  '/events/:eventId/sections',
  authenticate,
  authorize('ADMIN'),
  createVenueSection
);

// GET /api/venues/events/:eventId/sections
router.get('/events/:eventId/sections', getEventSections);

// ────────────────────────────────────────────────────────────────
// SEATS (Seating sections)
// ────────────────────────────────────────────────────────────────

// GET /api/venues/sections/:sectionId/seats/:eventId
router.get(
  '/sections/:sectionId/seats/:eventId',
  getAvailableSeats
);

// POST /api/venues/seats/:seatId/hold
router.post(
  '/seats/:seatId/hold',
  authenticate,
  authorize('CUSTOMER'),
  holdSeat
);

// POST /api/venues/seats/:seatId/release
router.post(
  '/seats/:seatId/release',
  authenticate,
  authorize('CUSTOMER'),
  releaseSeat
);

// POST /api/venues/seats/:seatId/confirm
router.post(
  '/seats/:seatId/confirm',
  authenticate,
  authorize('CUSTOMER'),
  confirmSeatPurchase
);

export default router;
