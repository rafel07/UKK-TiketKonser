import { Router } from 'express';
import {
  getDashboardStats,
  getSystemLogs,
  getAllUsers,
  createUserBySuperadmin,
  updateUserBySuperadmin,
  suspendUser,
  activateUser,
  deleteUser,
  getAdminTickets,
  createAdminTicket,
  updateAdminTicket,
  deleteAdminTicket,
  getAdminOrders,
  updateAdminOrderStatus,
  getSelectableBuyers,
} from '../controllers/admin.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';

const router = Router();

router.get('/dashboard/stats', authenticate, authorize('ADMIN', 'SUPERADMIN'), getDashboardStats);
router.get('/buyers', authenticate, authorize('ADMIN', 'SUPERADMIN'), getSelectableBuyers);

router.get('/tickets', authenticate, authorize('ADMIN', 'SUPERADMIN'), getAdminTickets);
router.post('/tickets', authenticate, authorize('ADMIN', 'SUPERADMIN'), createAdminTicket);
router.put('/tickets/:ticketId', authenticate, authorize('ADMIN', 'SUPERADMIN'), updateAdminTicket);
router.delete('/tickets/:ticketId', authenticate, authorize('ADMIN', 'SUPERADMIN'), deleteAdminTicket);

router.get('/orders', authenticate, authorize('ADMIN', 'SUPERADMIN'), getAdminOrders);
router.patch('/orders/:orderId/status', authenticate, authorize('ADMIN', 'SUPERADMIN'), updateAdminOrderStatus);

router.get('/logs', authenticate, authorize('SUPERADMIN'), getSystemLogs);
router.get('/users', authenticate, authorize('SUPERADMIN'), getAllUsers);
router.post('/users', authenticate, authorize('SUPERADMIN'), createUserBySuperadmin);
router.put('/users/:id', authenticate, authorize('SUPERADMIN'), updateUserBySuperadmin);
router.patch('/users/:id/suspend', authenticate, authorize('SUPERADMIN'), suspendUser);
router.patch('/users/:id/activate', authenticate, authorize('SUPERADMIN'), activateUser);
router.delete('/users/:id', authenticate, authorize('SUPERADMIN'), deleteUser);

export default router;
