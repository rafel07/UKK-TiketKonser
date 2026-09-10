import { Request, Response, NextFunction } from 'express';
import {
  createMidtransPaymentService,
  verifyMidtransPaymentService,
  getPaymentStatusService,
} from '../services/payment.service';
import { sendSuccess, sendCreated } from '../utils/response';

// POST /api/payments/create — Create Midtrans payment snap
export const createPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { orderId, orderCode, totalAmount, itemDetails } = req.body;

    const payment = await createMidtransPaymentService({
      orderId,
      orderCode,
      totalAmount,
      itemDetails,
      customerDetails: {
        userId: req.user!.userId,
        name: req.user!.userId.toString(), // Will be replaced with actual user name
        email: req.user!.email,
      },
    });

    sendCreated(res, 'Pembayaran berhasil dibuat', payment);
  } catch (error) {
    next(error);
  }
};

// POST /api/payments/verify — Verify Midtrans payment
export const verifyPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { transactionId } = req.body;

    const result = await verifyMidtransPaymentService(transactionId);

    sendSuccess(res, 'Pembayaran berhasil diverifikasi', result);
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
    const payment = await getPaymentStatusService(req.params.transactionId);

    sendSuccess(res, 'Status pembayaran berhasil diambil', payment);
  } catch (error) {
    next(error);
  }
};

// POST /api/payments/webhook — Midtrans webhook notification
export const handleMidtransWebhook = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Midtrans akan mengirim notifikasi status transaksi
    const notificationData = req.body;

    if (notificationData.transaction_status) {
      await verifyMidtransPaymentService(notificationData.transaction_id);
    }

    // Respond dengan 200 agar Midtrans tahu webhook diterima
    res.status(200).json({ success: true, message: 'Webhook received' });
  } catch (error) {
    next(error);
  }
};
