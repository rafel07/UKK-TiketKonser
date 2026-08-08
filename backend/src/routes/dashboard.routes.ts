import { Router } from 'express';
import { getDashboardSummary } from '../controllers/dashboard.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';

const router = Router();

// GET /api/dashboard/summary — Admin only
router.get('/summary', authenticate, authorize('ADMIN'), getDashboardSummary);

export default router;
