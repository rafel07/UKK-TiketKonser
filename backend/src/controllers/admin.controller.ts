import { Request, Response, NextFunction } from 'express';
import {
  getPendingEventsService,
  approveEventService,
  rejectEventService,
  getAllUsersService,
  getUserDetailsService,
  suspendUserService,
  activateUserService,
  getDashboardStatsService,
  createStaffService,
  getAllStaffService,
  assignStaffToEventService,
  getEventStaffAssignmentsService,
} from '../services/admin.service';
import { sendSuccess } from '../utils/response';

// GET /api/admin/events/pending — Get pending events for approval
export const getPendingEvents = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;

    const result = await getPendingEventsService(page, limit);

    sendSuccess(res, 'Daftar event yang menunggu approval berhasil diambil', result);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/events/:id/approve — Approve event
export const approveEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const eventId = parseInt(req.params.id, 10);

    const result = await approveEventService(eventId, req.user!.userId);

    sendSuccess(res, result.message, { eventId });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/events/:id/reject — Reject event
export const rejectEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const eventId = parseInt(req.params.id, 10);
    const { reason } = req.body;

    const result = await rejectEventService(eventId, req.user!.userId, reason);

    sendSuccess(res, result.message, { eventId });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/users — Get all users
export const getAllUsers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const role = typeof req.query.role === 'string' ? req.query.role : undefined;

    const result = await getAllUsersService(page, limit, role);

    sendSuccess(res, 'Daftar user berhasil diambil', result);
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/users/:id — Get user details
export const getUserDetails = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = parseInt(req.params.id, 10);

    const user = await getUserDetailsService(userId);

    sendSuccess(res, 'Data user berhasil diambil', user);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/users/:id/suspend — Suspend user
export const suspendUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = parseInt(req.params.id, 10);

    const result = await suspendUserService(userId);

    sendSuccess(res, result.message, { userId });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/users/:id/activate — Activate user
export const activateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = parseInt(req.params.id, 10);

    const result = await activateUserService(userId);

    sendSuccess(res, result.message, { userId });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/dashboard/stats — Get dashboard statistics
export const getDashboardStats = async (
  req: Request,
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

// POST /api/admin/staff — Tambah petugas (Admin only)
export const createStaff = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, phone, password } = req.body;
    const staff = await createStaffService({ name, email, phone, password });
    sendSuccess(res, 'Petugas berhasil dibuat', staff);
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/staff — Ambil seluruh daftar petugas
export const getAllStaff = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const staffList = await getAllStaffService();
    sendSuccess(res, 'Daftar petugas berhasil diambil', staffList);
  } catch (error) {
    next(error);
  }
};

// POST /api/admin/events/:eventId/staff — Assign petugas ke event
export const assignStaffToEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const eventId = parseInt(req.params.eventId, 10);
    const { staffId, assignmentType, gateId } = req.body;
    const result = await assignStaffToEventService({ eventId, staffId, assignmentType, gateId });
    sendSuccess(res, result.message);
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/events/:eventId/staff — Ambil petugas yang ditugaskan ke event
export const getEventStaff = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const eventId = parseInt(req.params.eventId, 10);
    const staff = await getEventStaffAssignmentsService(eventId);
    sendSuccess(res, 'Petugas yang ditugaskan berhasil diambil', staff);
  } catch (error) {
    next(error);
  }
};

