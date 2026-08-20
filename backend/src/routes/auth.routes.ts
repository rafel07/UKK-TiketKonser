import { Router } from 'express';
import { register, login, getMe, logout } from '../controllers/auth.controller';
import { validate } from '../middlewares/validation.middleware';
import { authenticate } from '../middlewares/auth.middleware';
import { registerSchema, loginSchema } from '../schemas/auth.schema';

const router = Router();

// POST /api/auth/register — Public
router.post('/register', validate(registerSchema), register);

// POST /api/auth/login — Public
router.post('/login', validate(loginSchema), login);

// GET /api/auth/me — Private (semua role)
router.get('/me', authenticate, getMe);

// POST /api/auth/logout — client-side token invalidation for stateless JWT
router.post('/logout', authenticate, logout);

export default router;
