import { Router } from 'express';
import { getTrendingConcertsHandler } from '../controllers/trending.controller';
import { publicRateLimiter } from '../middlewares/rate-limit.middleware';

const router = Router();

// GET /api/concerts/trending — Public endpoint (rate limited & cached 3 mins)
router.get('/trending', publicRateLimiter, getTrendingConcertsHandler);

export default router;
