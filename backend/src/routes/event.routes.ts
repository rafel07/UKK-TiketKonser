import { Router } from 'express';
import {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  closeSale,
} from '../controllers/event.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validation.middleware';
import { createEventSchema, updateEventSchema } from '../schemas/event.schema';

const router = Router();

// GET /api/events — Public
router.get('/', getAllEvents);

// GET /api/events/:id — Public
router.get('/:id', getEventById);

// POST /api/events — Admin only
router.post('/', authenticate, authorize('ADMIN'), validate(createEventSchema), createEvent);

// PUT /api/events/:id — Admin only
router.put('/:id', authenticate, authorize('ADMIN'), validate(updateEventSchema), updateEvent);

// DELETE /api/events/:id — Admin only
router.delete('/:id', authenticate, authorize('ADMIN'), deleteEvent);

// PATCH /api/events/:id/close-sale — Admin only
router.patch('/:id/close-sale', authenticate, authorize('ADMIN'), closeSale);

export default router;
