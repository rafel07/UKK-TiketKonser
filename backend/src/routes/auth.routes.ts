import { Router } from 'express';
import { register, login, getMe, logout } from '../controllers/auth.controller';
import { validate } from '../middlewares/validation.middleware';
import { authenticate } from '../middlewares/auth.middleware';
import { loginRateLimiter } from '../middlewares/rate-limit.middleware';
import { registerSchema, loginSchema } from '../schemas/auth.schema';

const router = Router();

// POST /api/auth/register — Public
router.post('/register', loginRateLimiter, validate(registerSchema), register);

// POST /api/auth/login — Public (rate limited)
router.post('/login', loginRateLimiter, validate(loginSchema), login);

// GET /api/auth/me — Private (semua role)
router.get('/me', authenticate, getMe);

// POST /api/auth/logout — client-side token invalidation for stateless JWT
router.post('/logout', authenticate, logout);

export default router;
