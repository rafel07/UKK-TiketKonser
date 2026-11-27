import { ResultSetHeader } from 'mysql2';
import bcrypt from 'bcryptjs';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';

// Get all pending events for approval
export const getPendingEventsService = async (page: number = 1, limit: number = 20) => {
  const offset = (page - 1) * limit;

  const [events] = await pool.execute<any>(
    `SELECT e.id, e.title, e.description, e.location, e.event_date,
            e.image, e.approval_status, e.created_at,
            o.name as organizer_name, o.id as organizer_id
     FROM events e
     JOIN organizers o ON e.organizer_id = o.id
     WHERE e.approval_status = 'PENDING'
     ORDER BY e.created_at ASC
     LIMIT ? OFFSET ?`,
    [limit, offset]
  );

  const [countResult] = await pool.execute<any>(
    'SELECT COUNT(*) as total FROM events WHERE approval_status = ?',
    ['PENDING']
  );

  return {
    data: events,
    pagination: {
      total: countResult[0].total,
      page,
      limit,
      pages: Math.ceil(countResult[0].total / limit),
    },
  };
};

// Approve event
export const approveEventService = async (eventId: number, adminId: number) => {
  const [event] = await pool.execute<any>(
    'SELECT id FROM events WHERE id = ? AND approval_status = ?',
    [eventId, 'PENDING']
  );

  if (event.length === 0) {
    throw new AppError('Event tidak ditemukan atau sudah di-approve', 404);
  }

  await pool.execute(
    'UPDATE events SET approval_status = ?, updated_at = NOW() WHERE id = ?',
    ['APPROVED', eventId]
  );

  return { success: true, message: 'Event berhasil di-approve' };
};

// Reject event
export const rejectEventService = async (
  eventId: number,
  adminId: number,
  reason: string
) => {
  const [event] = await pool.execute<any>(
    'SELECT id FROM events WHERE id = ? AND approval_status = ?',
    [eventId, 'PENDING']
  );

  if (event.length === 0) {
    throw new AppError('Event tidak ditemukan atau sudah di-review', 404);
  }

  await pool.execute(
    'UPDATE events SET approval_status = ?, updated_at = NOW() WHERE id = ?',
    ['REJECTED', eventId]
  );

  // Optionally store rejection reason in event_approvals table
  await pool.execute(
    `INSERT INTO event_approvals (event_id, organizer_id, status, rejection_reason, reviewed_by, reviewed_at)
     SELECT id, organizer_id, 'REJECTED', ?, ?, NOW()
     FROM events WHERE id = ?`,
    [reason, adminId, eventId]
  );

  return { success: true, message: 'Event berhasil ditolak' };
};

// Get all users for admin
export const getAllUsersService = async (
  page: number = 1,
  limit: number = 20,
  role?: string
) => {
  const offset = (page - 1) * limit;
  let query = 'SELECT id, name, email, role, is_active, created_at FROM users';
  const values: any[] = [];

  if (role) {
    query += ' WHERE role = ?';
    values.push(role);
  }

  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  values.push(limit, offset);

  const [users] = await pool.execute<any>(query, values);

  let countQuery = 'SELECT COUNT(*) as total FROM users';
  const countValues: any[] = [];

  if (role) {
    countQuery += ' WHERE role = ?';
    countValues.push(role);
  }

  const [countResult] = await pool.execute<any>(countQuery, countValues);

  return {
    data: users,
    pagination: {
      total: countResult[0].total,
      page,
      limit,
      pages: Math.ceil(countResult[0].total / limit),
    },
  };
};

// Get user details
export const getUserDetailsService = async (userId: number) => {
  const [users] = await pool.execute<any>(
    `SELECT id, name, email, role, is_active, is_verified, created_at, updated_at
     FROM users WHERE id = ?`,
    [userId]
  );

  if (users.length === 0) {
    throw new AppError('User tidak ditemukan', 404);
  }

  return users[0];
};

// Suspend user
export const suspendUserService = async (userId: number) => {
  const [result] = await pool.execute<ResultSetHeader>(
    'UPDATE users SET is_active = ?, updated_at = NOW() WHERE id = ?',
    [false, userId]
  );

  if (result.affectedRows === 0) {
    throw new AppError('User tidak ditemukan', 404);
  }

  return { success: true, message: 'User berhasil disuspend' };
};

// Activate user
export const activateUserService = async (userId: number) => {
  const [result] = await pool.execute<ResultSetHeader>(
    'UPDATE users SET is_active = ?, updated_at = NOW() WHERE id = ?',
    [true, userId]
  );

  if (result.affectedRows === 0) {
    throw new AppError('User tidak ditemukan', 404);
  }

  return { success: true, message: 'User berhasil diaktifkan' };
};

// Get dashboard statistics
export const getDashboardStatsService = async () => {
  const [stats] = await pool.execute<any>(
    `SELECT
      (SELECT COUNT(*) FROM users WHERE role = 'CUSTOMER') as total_customers,
      (SELECT COUNT(*) FROM users WHERE role = 'ORGANIZER') as total_organizers,
      (SELECT COUNT(*) FROM events) as total_events,
      (SELECT COUNT(*) FROM events WHERE approval_status = 'APPROVED') as total_approved_events,
      (SELECT COUNT(*) FROM events WHERE approval_status = 'PENDING') as pending_events,
      COALESCE((SELECT SUM(total_amount) FROM orders WHERE status = 'PAID'), 0) as total_revenue,
      (SELECT COUNT(*) FROM orders WHERE status = 'PAID') as total_transactions,
      COALESCE((SELECT SUM(oi.quantity) FROM order_items oi INNER JOIN orders o ON oi.order_id = o.id WHERE o.status = 'PAID'), 0) as total_tickets_sold`
  );

  return stats[0];
};

// Create Staff (PETUGAS)
export const createStaffService = async (data: {
  name: string;
  email: string;
  phone?: string;
  password?: string;
}) => {
  const [existing] = await pool.execute<any[]>(
    'SELECT id FROM users WHERE email = ?',
    [data.email]
  );
  if (existing.length > 0) {
    throw new AppError('Email sudah terdaftar', 409);
  }

  const defaultPassword = data.password || 'petugas123';
  const hashedPassword = await bcrypt.hash(defaultPassword, 12);

  const [result] = await pool.execute<ResultSetHeader>(
    'INSERT INTO users (name, email, password, phone, role, is_active) VALUES (?, ?, ?, ?, ?, TRUE)',
    [data.name, data.email, hashedPassword, data.phone || null, 'STAFF']
  );

  return {
    id: result.insertId,
    name: data.name,
    email: data.email,
    phone: data.phone,
    role: 'PETUGAS',
  };
};

// Get All Staff (PETUGAS)
export const getAllStaffService = async () => {
  const [rows] = await pool.execute<any[]>(
    "SELECT id, name, email, phone, role, is_active, created_at FROM users WHERE role IN ('STAFF', 'PETUGAS') ORDER BY created_at DESC"
  );
  return rows.map((u) => ({
    ...u,
    role: 'PETUGAS',
  }));
};

// Assign Staff to Event
export const assignStaffToEventService = async (data: {
  eventId: number;
  staffId: number;
  assignmentType?: string;
  gateId?: number;
}) => {
  const assignmentType = data.assignmentType || 'CHECK_IN';
  await pool.execute(
    `INSERT INTO staff_assignments (event_id, staff_id, assignment_type, gate_id, is_active)
     VALUES (?, ?, ?, ?, TRUE)
     ON DUPLICATE KEY UPDATE assignment_type = VALUES(assignment_type), gate_id = VALUES(gate_id), is_active = TRUE`,
    [data.eventId, data.staffId, assignmentType, data.gateId || null]
  );

  return { success: true, message: 'Petugas berhasil ditugaskan ke event' };
};

// Get Event Staff Assignments
export const getEventStaffAssignmentsService = async (eventId: number) => {
  const [rows] = await pool.execute<any[]>(
    `SELECT sa.id, sa.event_id, sa.staff_id, sa.assignment_type, sa.is_active, sa.assigned_at,
            u.name as staff_name, u.email as staff_email, u.phone as staff_phone
     FROM staff_assignments sa
     JOIN users u ON sa.staff_id = u.id
     WHERE sa.event_id = ? AND sa.is_active = TRUE`,
    [eventId]
  );
  return rows;
};

