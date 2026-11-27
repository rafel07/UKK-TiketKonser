import { Request, Response, NextFunction } from 'express';
import {
  createMidtransPaymentService,
  verifyMidtransPaymentService,
  getPaymentStatusService,
  processMidtransWebhookService,
} from '../services/payment.service';
import { sendSuccess, sendCreated } from '../utils/response';

// POST /api/payments/create — Create Midtrans payment snap
export const createPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { orderId, orderCode } = req.body;

    const payment = await createMidtransPaymentService({
      orderId: Number(orderId),
      orderCode,
      customerDetails: {
        userId: req.user!.userId,
        name: req.user!.email.split('@')[0],
        email: req.user!.email,
      },
    });

    sendCreated(res, 'Pembayaran berhasil dibuat', payment);
  } catch (error) {
    next(error);
  }
};

// POST /api/payments/verify — Verify Midtrans payment status
export const verifyPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { transactionId } = req.body;
    const result = await verifyMidtransPaymentService(transactionId);
    sendSuccess(res, 'Status pembayaran berhasil diverifikasi', result);
  } catch (error) {
    next(error);
  }
};

// GET /api/payments/:transactionId — Get payment status
export const getPaymentStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const payment = await getPaymentStatusService(
      req.params.transactionId,
      req.user!.userId,
      req.user!.role
    );
    sendSuccess(res, 'Status pembayaran berhasil diambil', payment);
  } catch (error) {
    next(error);
  }
};

// POST /api/payments/webhook — Midtrans webhook notification (signature verified)
export const handleMidtransWebhook = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await processMidtransWebhookService(req.body);
    res.status(200).json({ success: true, message: 'Webhook processed', data: result });
  } catch (error) {
    next(error);
  }
};
