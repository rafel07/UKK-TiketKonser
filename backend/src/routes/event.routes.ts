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

router.get('/', getAllEvents);
router.get('/search', searchEvents);
router.get('/upcoming', getUpcomingEvents);
router.get('/featured', getFeaturedEvents);
router.get('/:id', getEventById);

router.post('/', authenticate, authorize('ADMIN', 'SUPERADMIN'), validate(createEventSchema), createEvent);
router.put('/:id', authenticate, authorize('ADMIN', 'SUPERADMIN'), validate(updateEventSchema), updateEvent);
router.delete('/:id', authenticate, authorize('ADMIN', 'SUPERADMIN'), deleteEvent);
router.patch('/:id/close-sale', authenticate, authorize('ADMIN', 'SUPERADMIN'), closeSale);

export default router;
