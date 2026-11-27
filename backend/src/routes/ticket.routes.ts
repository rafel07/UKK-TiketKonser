import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { publicRateLimiter } from '../middlewares/rate-limit.middleware';
import {
  createTicketType,
  getEventTickets,
  checkTicketAvailability,
  getEventTicketSummary,
  checkEventSoldOut,
  getMyTickets,
  getEventLiveCategories,
} from '../controllers/ticket-inventory.controller';

const router = Router();

// GET /api/tickets/my — Authenticated User's own tickets (must be above /:ticketTypeId)
router.get('/my', authenticate, authorize('USER', 'CUSTOMER'), getMyTickets);

// GET /api/tickets/events/:eventId/live — Live slot availability (quota - sold - held)
router.get('/events/:eventId/live', publicRateLimiter, getEventLiveCategories);

// ────────────────────────────────────────────────────────────────
// TICKET TYPES (Admin only)
// ────────────────────────────────────────────────────────────────

// POST /api/tickets/events/:eventId/types
router.post(
  '/events/:eventId/types',
  authenticate,
  authorize('ADMIN'),
  createTicketType
);

// GET /api/tickets/events/:eventId/types
router.get('/events/:eventId/types', getEventTickets);

// ────────────────────────────────────────────────────────────────
// AVAILABILITY CHECK
// ────────────────────────────────────────────────────────────────

// GET /api/tickets/:ticketTypeId/availability?quantity=10
router.get(
  '/:ticketTypeId/availability',
  checkTicketAvailability
);

// ────────────────────────────────────────────────────────────────
// INVENTORY SUMMARY
// ────────────────────────────────────────────────────────────────

// GET /api/tickets/events/:eventId/summary
router.get('/events/:eventId/summary', getEventTicketSummary);

// GET /api/tickets/events/:eventId/sold-out
router.get('/events/:eventId/sold-out', checkEventSoldOut);

export default router;
