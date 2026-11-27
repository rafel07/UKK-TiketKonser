import { Router } from 'express';
import {
  createPayment,
  verifyPayment,
  getPaymentStatus,
  handleMidtransWebhook,
} from '../controllers/payment.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';

const router = Router();

// POST /api/payments/create — Create payment snap (User/Customer only)
router.post('/create', authenticate, authorize('USER', 'CUSTOMER'), createPayment);

// POST /api/payments/verify — Verify payment status (User/Customer only)
router.post('/verify', authenticate, authorize('USER', 'CUSTOMER'), verifyPayment);

// GET /api/payments/:transactionId — Get payment status (Customer + Admin)
router.get('/:transactionId', authenticate, getPaymentStatus);

// POST /api/payments/webhook — Midtrans notification (No auth needed)
router.post('/webhook', handleMidtransWebhook);

export default router;
