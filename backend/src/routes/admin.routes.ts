import { Router } from 'express';
import {
  getPendingEvents,
  approveEvent,
  rejectEvent,
  getAllUsers,
  getUserDetails,
  suspendUser,
  activateUser,
  getDashboardStats,
  createStaff,
  getAllStaff,
  assignStaffToEvent,
  getEventStaff,
  verifyManualOrder,
  refundTicket,
  cancelEvent,
  getEventAnalytics,
  resetStaffPassword,
  setStaffStatus,
  getScanLogs,
} from '../controllers/admin.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';

const router = Router();

// All admin routes require authentication and ADMIN role

// GET /api/admin/events/pending — Get pending events
router.get('/events/pending', authenticate, authorize('ADMIN'), getPendingEvents);

// PATCH /api/admin/events/:id/approve — Approve event
router.patch('/events/:id/approve', authenticate, authorize('ADMIN'), approveEvent);

// PATCH /api/admin/events/:id/reject — Reject event
router.patch('/events/:id/reject', authenticate, authorize('ADMIN'), rejectEvent);

// GET /api/admin/users — Get all users
router.get('/users', authenticate, authorize('ADMIN'), getAllUsers);

// GET /api/admin/users/:id — Get user details
router.get('/users/:id', authenticate, authorize('ADMIN'), getUserDetails);

// PATCH /api/admin/users/:id/suspend — Suspend user
router.patch('/users/:id/suspend', authenticate, authorize('ADMIN'), suspendUser);

// PATCH /api/admin/users/:id/activate — Activate user
router.patch('/users/:id/activate', authenticate, authorize('ADMIN'), activateUser);

// GET /api/admin/dashboard/stats — Get dashboard stats
router.get('/dashboard/stats', authenticate, authorize('ADMIN'), getDashboardStats);

// ─── Staff Management Routes ──────────────────────────────────────────
// POST /api/admin/staff — Tambah Petugas (PETUGAS)
router.post('/staff', authenticate, authorize('ADMIN'), createStaff);

// GET /api/admin/staff — Daftar Petugas
router.get('/staff', authenticate, authorize('ADMIN'), getAllStaff);

// POST /api/admin/events/:eventId/staff — Penugasan Petugas ke Event
router.post('/events/:eventId/staff', authenticate, authorize('ADMIN'), assignStaffToEvent);

// GET /api/admin/events/:eventId/staff — Daftar Petugas yang Ditugaskan
router.get('/events/:eventId/staff', authenticate, authorize('ADMIN'), getEventStaff);

// PATCH /api/admin/staff/:staffId/reset-password — Reset password petugas
router.patch('/staff/:staffId/reset-password', authenticate, authorize('ADMIN'), resetStaffPassword);

// PATCH /api/admin/staff/:staffId/status — Aktifkan / nonaktifkan petugas
router.patch('/staff/:staffId/status', authenticate, authorize('ADMIN'), setStaffStatus);

// ─── Order, Ticket Refund, Event Cancel & Scan Logs (Admin) ───────────
router.post('/orders/:orderId/verify-manual', authenticate, authorize('ADMIN'), verifyManualOrder);
router.post('/tickets/:ticketId/refund', authenticate, authorize('ADMIN'), refundTicket);
router.post('/events/:eventId/cancel', authenticate, authorize('ADMIN'), cancelEvent);
router.get('/events/:eventId/analytics', authenticate, authorize('ADMIN'), getEventAnalytics);
router.get('/scan-logs', authenticate, authorize('ADMIN'), getScanLogs);

export default router;
