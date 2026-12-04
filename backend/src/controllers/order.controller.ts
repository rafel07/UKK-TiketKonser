import { Request, Response, NextFunction } from 'express';
import {
  createOrderService,
  confirmOrderPaymentService,
  cancelOrderService,
  getAllOrdersService,
  getOrderByIdService,
  getMyOrdersService,
  uploadPaymentProofService,
} from '../services/order.service';
import { sendSuccess, sendCreated } from '../utils/response';
import { AppError } from '../middlewares/error.middleware';

export const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const order = await createOrderService(req.user!.userId, req.body, {
      userId: req.user?.userId,
      email: req.user?.email,
      role: req.user?.role,
      ipAddress: req.ip,
    });
    sendCreated(res, 'Order berhasil dibuat', order);
  } catch (error) {
    next(error);
  }
};

export const payOrder = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const order = await confirmOrderPaymentService(
      req.params.id,
      req.user!.userId,
      req.body?.paymentMethod,
      {
        userId: req.user?.userId,
        email: req.user?.email,
        role: req.user?.role,
        ipAddress: req.ip,
      }
    );
    sendSuccess(res, 'Pembayaran berhasil dikonfirmasi dan e-ticket diterbitkan', order);
  } catch (error) {
    next(error);
  }
};

export const cancelOrder = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const order = await cancelOrderService(req.params.id, req.user!.userId, {
      userId: req.user?.userId,
      email: req.user?.email,
      role: req.user?.role,
      ipAddress: req.ip,
    });
    sendSuccess(res, 'Order berhasil dibatalkan', order);
  } catch (error) {
    next(error);
  }
};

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

export const getOrderById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const order = await getOrderByIdService(req.params.id, req.user!.userId, req.user!.role);
    sendSuccess(res, 'Detail order berhasil diambil', order);
  } catch (error) {
    next(error);
  }
};

export const uploadPaymentProof = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, message: 'ID order tidak valid' });
      return;
    }

    if (!req.file) {
      throw new AppError('Bukti pembayaran wajib diupload', 400);
    }

    const paymentMethod = req.body.paymentMethod || 'TRANSFER';
    const proofImageUrl = `/uploads/${req.file.filename}`;
    const payment = await uploadPaymentProofService(id, req.user!.userId, proofImageUrl, paymentMethod);
    sendSuccess(res, 'Bukti pembayaran berhasil diupload', payment);
  } catch (error) {
    next(error);
  }
};
