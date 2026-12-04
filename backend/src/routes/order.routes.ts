import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import {
  createOrder,
  payOrder,
  cancelOrder,
  getAllOrders,
  getMyOrders,
  getOrderById,
  uploadPaymentProof,
} from '../controllers/order.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { checkoutRateLimiter } from '../middlewares/rate-limit.middleware';
import { validate } from '../middlewares/validation.middleware';
import { createOrderSchema, payOrderSchema } from '../schemas/order.schema';
import { env } from '../config/env';

const router = Router();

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
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.post('/', authenticate, authorize('USER'), checkoutRateLimiter, validate(createOrderSchema), createOrder);
router.get('/my', authenticate, authorize('USER'), getMyOrders);
router.get('/', authenticate, authorize('ADMIN', 'SUPERADMIN'), getAllOrders);
router.get('/:id', authenticate, getOrderById);
router.post('/:id/pay', authenticate, authorize('USER'), validate(payOrderSchema), payOrder);
router.post('/:id/cancel', authenticate, authorize('USER'), cancelOrder);
router.patch('/:id/payment', authenticate, authorize('USER'), upload.single('proofImage'), uploadPaymentProof);

export default router;
