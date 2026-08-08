import { Router } from 'express';
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/category.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validation.middleware';
import { createCategorySchema, updateCategorySchema } from '../schemas/category.schema';

const router = Router();

// GET /api/categories?eventId=1 — Public (bisa filter by eventId)
router.get('/', getAllCategories);

// GET /api/categories/:id — Public
router.get('/:id', getCategoryById);

// POST /api/categories — Admin only
router.post('/', authenticate, authorize('ADMIN'), validate(createCategorySchema), createCategory);

// PUT /api/categories/:id — Admin only
router.put('/:id', authenticate, authorize('ADMIN'), validate(updateCategorySchema), updateCategory);

// DELETE /api/categories/:id — Admin only
router.delete('/:id', authenticate, authorize('ADMIN'), deleteCategory);

export default router;
