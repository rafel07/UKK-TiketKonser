import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import {
  getMyTickets,
  getTicketById,
  getEventLiveCategories,
} from '../controllers/ticket-inventory.controller';

const router = Router();

router.get('/my', authenticate, authorize('USER', 'ADMIN', 'SUPERADMIN'), getMyTickets);
router.get('/events/:eventId/live', getEventLiveCategories);
router.get('/:id', authenticate, getTicketById);

export default router;
