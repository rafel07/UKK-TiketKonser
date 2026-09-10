import { Router } from 'express';
import {
  createPayment,
  verifyPayment,
  getPaymentStatus,
  handleMidtransWebhook,
} from '../controllers/payment.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// POST /api/payments/create — Create payment snap (Customer)
router.post('/create', authenticate, createPayment);

// POST /api/payments/verify — Verify payment status (Customer)
router.post('/verify', authenticate, verifyPayment);

// GET /api/payments/:transactionId — Get payment status (Customer + Admin)
router.get('/:transactionId', authenticate, getPaymentStatus);

// POST /api/payments/webhook — Midtrans notification (No auth needed)
router.post('/webhook', handleMidtransWebhook);

export default router;
