import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import {
  createOrder,
  getAllOrders,
  getMyOrders,
  getOrderById,
  uploadPaymentProof,
  verifyPayment,
} from '../controllers/order.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { checkoutRateLimiter } from '../middlewares/rate-limit.middleware';
import { validate } from '../middlewares/validation.middleware';
import { createOrderSchema } from '../schemas/order.schema';
import { env } from '../config/env';

const router = Router();

// ─── Multer config untuk upload bukti pembayaran ─────────────────────────────
const uploadDir = path.join(process.cwd(), env.UPLOAD_DIR);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `payment-proof-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Hanya file gambar yang diizinkan (jpeg, jpg, png, webp)'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // Max 5MB
});

// ─── Routes ──────────────────────────────────────────────────────────────────

// POST /api/orders — Customer / User only (rate limited)
router.post(
  '/',
  authenticate,
  authorize('USER', 'CUSTOMER'),
  checkoutRateLimiter,
  validate(createOrderSchema),
  createOrder
);

// GET /api/orders/my — Customer / User only (HARUS di atas /:id agar tidak konflik)
router.get('/my', authenticate, authorize('USER', 'CUSTOMER'), getMyOrders);

// GET /api/orders — Admin only
router.get('/', authenticate, authorize('ADMIN'), getAllOrders);

// GET /api/orders/:id — Admin (semua) dan Customer (milik sendiri)
router.get('/:id', authenticate, getOrderById);

// PATCH /api/orders/:id/payment — Customer (upload bukti bayar)
router.patch(
  '/:id/payment',
  authenticate,
  authorize('CUSTOMER'),
  upload.single('proofImage'),
  uploadPaymentProof
);

// PATCH /api/orders/:id/verify — Admin (verifikasi/tolak payment)
router.patch(
  '/:id/verify',
  authenticate,
  authorize('ADMIN'),
  verifyPayment
);

export default router;
