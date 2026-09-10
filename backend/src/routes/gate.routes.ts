import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import {
  createAccessZone,
  getEventAccessZones,
  createGate,
  getEventGates,
  addGateAccessZone,
  getGateAccessZones,
} from '../controllers/gate.controller';

const router = Router();

// ────────────────────────────────────────────────────────────────
// ACCESS ZONES (Admin only)
// ────────────────────────────────────────────────────────────────

// POST /api/gates/events/:eventId/zones
router.post(
  '/events/:eventId/zones',
  authenticate,
  authorize('ADMIN'),
  createAccessZone
);

// GET /api/gates/events/:eventId/zones
router.get('/events/:eventId/zones', getEventAccessZones);

// ────────────────────────────────────────────────────────────────
// GATES (Admin only)
// ────────────────────────────────────────────────────────────────

// POST /api/gates/events/:eventId/gates
router.post(
  '/events/:eventId/gates',
  authenticate,
  authorize('ADMIN'),
  createGate
);

// GET /api/gates/events/:eventId/gates
router.get('/events/:eventId/gates', getEventGates);

// ────────────────────────────────────────────────────────────────
// GATE ACCESS ZONE MAPPING (Admin only)
// ────────────────────────────────────────────────────────────────

// POST /api/gates/:gateId/access-zones
router.post(
  '/:gateId/access-zones',
  authenticate,
  authorize('ADMIN'),
  addGateAccessZone
);

// GET /api/gates/:gateId/access-zones
router.get('/:gateId/access-zones', getGateAccessZones);

export default router;
