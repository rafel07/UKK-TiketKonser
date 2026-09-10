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
import { validate } from '../middlewares/validation.middleware';
import { createEventSchema, updateEventSchema } from '../schemas/event.schema';

const router = Router();

// GET /api/events — Public
router.get('/', getAllEvents);

// Specific routes must be registered before /:id.
router.get('/search', searchEvents);
router.get('/upcoming', getUpcomingEvents);
router.get('/featured', getFeaturedEvents);

// GET /api/events/:id — Public
router.get('/:id', getEventById);

// POST /api/events — Admin or Organizer
router.post('/', authenticate, authorize('ADMIN', 'ORGANIZER'), validate(createEventSchema), createEvent);

// PUT /api/events/:id — Admin or Organizer (organizer can only edit own events)
router.put('/:id', authenticate, authorize('ADMIN', 'ORGANIZER'), validate(updateEventSchema), updateEvent);

// DELETE /api/events/:id — Admin or Organizer (organizer can only delete own events)
router.delete('/:id', authenticate, authorize('ADMIN', 'ORGANIZER'), deleteEvent);

// PATCH /api/events/:id/close-sale — Admin only
router.patch('/:id/close-sale', authenticate, authorize('ADMIN'), closeSale);

export default router;
