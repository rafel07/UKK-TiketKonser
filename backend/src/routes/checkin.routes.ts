import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import {
  validateQRCode,
  performCheckIn,
  getCheckInHistory,
  getCheckInStats,
} from '../controllers/checkin.controller';

const router = Router();

// ────────────────────────────────────────────────────────────────
// QR VALIDATION
// ────────────────────────────────────────────────────────────────

// POST /api/checkins/validate
// Validate QR code sebelum check-in
router.post('/validate', validateQRCode);

// ────────────────────────────────────────────────────────────────
// PERFORM CHECK-IN (Staff/Petugas only)
// ────────────────────────────────────────────────────────────────

// POST /api/checkins/checkin
// Perform actual check-in dengan atomic operation
router.post(
  '/checkin',
  authenticate,
  authorize('PETUGAS', 'STAFF'),
  performCheckIn
);

// ────────────────────────────────────────────────────────────────
// HISTORY & STATS
// ────────────────────────────────────────────────────────────────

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
