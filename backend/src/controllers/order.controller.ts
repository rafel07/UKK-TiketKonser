import { Request, Response, NextFunction } from 'express';
import {
  createOrderService,
  getAllOrdersService,
  getOrderByIdService,
  getMyOrdersService,
  uploadPaymentProofService,
  verifyPaymentService,
} from '../services/order.service';
import { sendSuccess, sendCreated } from '../utils/response';
import { AppError } from '../middlewares/error.middleware';

const parseId = (param: string): number | null => {
  const id = parseInt(param, 10);
  return isNaN(id) ? null : id;
};

// POST /api/orders — Customer only
export const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const order = await createOrderService(req.user!.userId, req.body);
    sendCreated(res, 'Order berhasil dibuat', order);
  } catch (error) {
    next(error);
  }
};

// GET /api/orders — Admin only
export const getAllOrders = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const orders = await getAllOrdersService();
    sendSuccess(res, 'Daftar order berhasil diambil', orders);
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/my — Customer only
export const getMyOrders = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const orders = await getMyOrdersService(req.user!.userId);
    sendSuccess(res, 'Riwayat order berhasil diambil', orders);
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/:id — Admin (semua) atau Customer (milik sendiri)
export const getOrderById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseId(req.params.id);
    if (!id) { res.status(400).json({ success: false, message: 'ID order tidak valid' }); return; }
    const order = await getOrderByIdService(id, req.user!.userId, req.user!.role);
    sendSuccess(res, 'Detail order berhasil diambil', order);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/orders/:id/payment — Customer (upload bukti)
export const uploadPaymentProof = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseId(req.params.id);
    if (!id) { res.status(400).json({ success: false, message: 'ID order tidak valid' }); return; }

    // File dihandle oleh multer
    if (!req.file) {
      throw new AppError('Bukti pembayaran (file gambar) wajib diupload', 400);
    }

    const paymentMethod = req.body.paymentMethod || 'TRANSFER';
    const proofImageUrl = `/uploads/${req.file.filename}`;
    const payment = await uploadPaymentProofService(id, req.user!.userId, proofImageUrl, paymentMethod);
    sendSuccess(res, 'Bukti pembayaran berhasil diupload, menunggu verifikasi admin', payment);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/orders/:id/verify — Admin (verifikasi atau tolak)
export const verifyPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseId(req.params.id);
    if (!id) { res.status(400).json({ success: false, message: 'ID order tidak valid' }); return; }

    const { action } = req.body as { action: string };

    if (!action || !['VERIFY', 'REJECT'].includes(action)) {
      throw new AppError('Action wajib diisi: "VERIFY" atau "REJECT"', 400);
    }

    const result = await verifyPaymentService(
      id,
      action as 'VERIFY' | 'REJECT'
    );

    sendSuccess(res, result.message, { orderStatus: result.orderStatus });
  } catch (error) {
    next(error);
  }
};
