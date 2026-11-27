import { Router } from 'express';
import {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  closeSale,
  searchEvents,
  getUpcomingEvents,
  getFeaturedEvents,
} from '../controllers/event.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { publicRateLimiter } from '../middlewares/rate-limit.middleware';
import { validate } from '../middlewares/validation.middleware';
import { createEventSchema, updateEventSchema } from '../schemas/event.schema';

const router = Router();

// GET /api/events — Public (rate limited)
router.get('/', publicRateLimiter, getAllEvents);

// Specific routes must be registered before /:id.
router.get('/search', publicRateLimiter, searchEvents);
router.get('/upcoming', publicRateLimiter, getUpcomingEvents);
router.get('/featured', publicRateLimiter, getFeaturedEvents);

// GET /api/events/:id — Public (rate limited)
router.get('/:id', publicRateLimiter, getEventById);

// POST /api/events — Admin or Organizer
router.post('/', authenticate, authorize('ADMIN', 'ORGANIZER'), validate(createEventSchema), createEvent);

// PUT /api/events/:id — Admin or Organizer (organizer can only edit own events)
router.put('/:id', authenticate, authorize('ADMIN', 'ORGANIZER'), validate(updateEventSchema), updateEvent);

// DELETE /api/events/:id — Admin or Organizer (organizer can only delete own events)
router.delete('/:id', authenticate, authorize('ADMIN', 'ORGANIZER'), deleteEvent);

// PATCH /api/events/:id/close-sale — Admin only
router.patch('/:id/close-sale', authenticate, authorize('ADMIN'), closeSale);

export default router;
