import { Request, Response, NextFunction } from 'express';
import {
  getDashboardStatsService,
  getAllUsersService,
  createUserBySuperadminService,
  updateUserBySuperadminService,
  suspendUserService,
  activateUserService,
  deleteUserService,
  getAllAdminTicketsService,
  createAdminTicketService,
  updateAdminTicketService,
  deleteAdminTicketService,
  updateOrderStatusByAdminService,
  getSelectableBuyersService,
} from '../services/admin.service';
import { getSystemLogsService } from '../services/system-log.service';
import { getAllOrdersService } from '../services/order.service';
import { sendSuccess, sendCreated } from '../utils/response';

const actorFromReq = (req: Request) => ({
  userId: req.user?.userId,
  email: req.user?.email,
  role: req.user?.role,
  ipAddress: req.ip,
});

export const getDashboardStats = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const stats = await getDashboardStatsService();
    sendSuccess(res, 'Statistik dashboard berhasil diambil', stats);
  } catch (error) {
    next(error);
  }
};

export const getSystemLogs = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await getSystemLogsService({
      action: typeof req.query.action === 'string' ? req.query.action : undefined,
      entityType: typeof req.query.entityType === 'string' ? req.query.entityType : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 50,
    });
    sendSuccess(res, 'System logs berhasil diambil', result);
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 50;
    const role = typeof req.query.role === 'string' ? req.query.role : undefined;
    const result = await getAllUsersService(page, limit, role);
    sendSuccess(res, 'Daftar user berhasil diambil', result);
  } catch (error) {
    next(error);
  }
};

export const createUserBySuperadmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await createUserBySuperadminService(req.body, actorFromReq(req));
    sendCreated(res, 'User berhasil dibuat', user);
  } catch (error) {
    next(error);
  }
};

export const updateUserBySuperadmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = parseInt(req.params.id, 10);
    const user = await updateUserBySuperadminService(userId, req.body, actorFromReq(req));
    sendSuccess(res, 'Data user berhasil diperbarui', user);
  } catch (error) {
    next(error);
  }
};

export const suspendUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = parseInt(req.params.id, 10);
    const result = await suspendUserService(userId, actorFromReq(req));
    sendSuccess(res, result.message, { userId });
  } catch (error) {
    next(error);
  }
};

export const activateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = parseInt(req.params.id, 10);
    const result = await activateUserService(userId, actorFromReq(req));
    sendSuccess(res, result.message, { userId });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = parseInt(req.params.id, 10);
    await deleteUserService(userId, actorFromReq(req));
    sendSuccess(res, 'User berhasil dihapus');
  } catch (error) {
    next(error);
  }
};

export const getAdminTickets = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const eventId = req.query.eventId ? parseInt(String(req.query.eventId), 10) : undefined;
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const tickets = await getAllAdminTicketsService(eventId, status);
    sendSuccess(res, 'Daftar tiket berhasil diambil', tickets);
  } catch (error) {
    next(error);
  }
};

export const createAdminTicket = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const created = await createAdminTicketService(req.body, actorFromReq(req));
    sendCreated(res, 'Tiket berhasil diterbitkan', created);
  } catch (error) {
    next(error);
  }
};

export const updateAdminTicket = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ticketId = parseInt(req.params.ticketId, 10);
    const updated = await updateAdminTicketService(ticketId, req.body, actorFromReq(req));
    sendSuccess(res, 'Tiket berhasil diperbarui', updated);
  } catch (error) {
    next(error);
  }
};

export const deleteAdminTicket = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const ticketId = parseInt(req.params.ticketId, 10);
    await deleteAdminTicketService(ticketId, actorFromReq(req));
    sendSuccess(res, 'Tiket berhasil dihapus');
  } catch (error) {
    next(error);
  }
};

export const getAdminOrders = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const orders = await getAllOrdersService();
    sendSuccess(res, 'Daftar pesanan berhasil diambil', orders);
  } catch (error) {
    next(error);
  }
};

export const updateAdminOrderStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const orderId = parseInt(req.params.orderId, 10);
    const result = await updateOrderStatusByAdminService(orderId, req.body.status, actorFromReq(req));
    sendSuccess(res, 'Status pesanan berhasil diperbarui', result);
  } catch (error) {
    next(error);
  }
};

export const getSelectableBuyers = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const buyers = await getSelectableBuyersService();
    sendSuccess(res, 'Daftar pembeli berhasil diambil', buyers);
  } catch (error) {
    next(error);
  }
};
