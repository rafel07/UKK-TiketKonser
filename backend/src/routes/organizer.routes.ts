import { Router } from 'express';
import {
  createOrganizerProfile,
  getOrganizerProfile,
  updateOrganizerProfile,
  getOrganizerEvents,
  getEventAnalytics,
} from '../controllers/organizer.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validation.middleware';
import { createOrganizerSchema, updateOrganizerSchema } from '../schemas/organizer.schema';

const router = Router();

// All organizer routes require authentication and ORGANIZER role

// POST /api/organizers — Create organizer profile
router.post('/', authenticate, authorize('CUSTOMER'), validate(createOrganizerSchema), createOrganizerProfile);

// GET /api/organizers/profile — Get current organizer profile
router.get('/profile', authenticate, authorize('ORGANIZER'), getOrganizerProfile);

// PUT /api/organizers/profile — Update organizer profile
router.put('/profile', authenticate, authorize('ORGANIZER'), validate(updateOrganizerSchema), updateOrganizerProfile);

// GET /api/organizers/events — Get organizer's events
router.get('/events', authenticate, authorize('ORGANIZER'), getOrganizerEvents);

// GET /api/organizers/events/:eventId/analytics — Get event analytics
router.get('/events/:eventId/analytics', authenticate, authorize('ORGANIZER'), getEventAnalytics);

export default router;
