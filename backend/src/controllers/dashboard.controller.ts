import { Request, Response, NextFunction } from 'express';
import { getDashboardSummaryService } from '../services/dashboard.service';
import { sendSuccess } from '../utils/response';

export const getDashboardSummary = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const summary = await getDashboardSummaryService();
    sendSuccess(res, 'Data dashboard berhasil diambil', summary);
  } catch (error) {
    next(error);
  }
};
