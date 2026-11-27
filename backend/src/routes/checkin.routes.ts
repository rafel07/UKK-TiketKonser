import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { scanRateLimiter } from '../middlewares/rate-limit.middleware';
import {
  performCheckIn,
  getCheckInHistory,
  getCheckInStats,
} from '../controllers/checkin.controller';

const router = Router();

// POST /api/checkins/scan & /checkin & /validate — PETUGAS only, rate limited
router.post(
  '/scan',
  authenticate,
  authorize('PETUGAS', 'STAFF'),
  scanRateLimiter,
  performCheckIn
);

router.post(
  '/checkin',
  authenticate,
  authorize('PETUGAS', 'STAFF'),
  scanRateLimiter,
  performCheckIn
);

router.post(
  '/validate',
  authenticate,
  authorize('PETUGAS', 'STAFF'),
  scanRateLimiter,
  performCheckIn
);

// GET /api/checkins/events/:eventId/history
router.get(
  '/events/:eventId/history',
  authenticate,
  authorize('ADMIN', 'PETUGAS', 'STAFF'),
  getCheckInHistory
);

// GET /api/checkins/events/:eventId/stats
router.get(
  '/events/:eventId/stats',
  authenticate,
  authorize('ADMIN'),
  getCheckInStats
);

export default router;
