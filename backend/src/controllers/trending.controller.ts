import { Request, Response, NextFunction } from 'express';
import { getTrendingConcerts } from '../services/trending.service';

export const getTrendingConcertsHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const limit = Math.min(12, Math.max(1, Number(req.query.limit) || 6));
    const result = await getTrendingConcerts(limit);
    res.json({
      success: true,
      cached: result.cached,
      data: result.items,
    });
  } catch (err) {
    next(err);
  }
};
