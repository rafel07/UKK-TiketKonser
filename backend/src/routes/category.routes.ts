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

router.get('/', getAllCategories);
router.get('/:id', getCategoryById);
router.post('/', authenticate, authorize('ADMIN', 'SUPERADMIN'), validate(createCategorySchema), createCategory);
router.put('/:id', authenticate, authorize('ADMIN', 'SUPERADMIN'), validate(updateCategorySchema), updateCategory);
router.delete('/:id', authenticate, authorize('ADMIN', 'SUPERADMIN'), deleteCategory);

export default router;
