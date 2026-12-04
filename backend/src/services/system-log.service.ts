import pool from '../config/database';

export interface SystemLogPayload {
  userId?: number | null;
  userName?: string | null;
  userEmail?: string | null;
  userRole?: string | null;
  action: string;
  entityType?: string | null;
  entityId?: string | number | null;
  description: string;
  ipAddress?: string | null;
}

export const recordSystemLog = async (payload: SystemLogPayload): Promise<void> => {
  try {
    await pool.execute(
      `INSERT INTO system_logs (user_id, user_name, user_email, user_role, action, entity_type, entity_id, description, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        payload.userId ?? null,
        payload.userName ?? null,
        payload.userEmail ?? null,
        payload.userRole ?? null,
        payload.action,
        payload.entityType ?? null,
        payload.entityId !== undefined && payload.entityId !== null ? String(payload.entityId) : null,
        payload.description,
        payload.ipAddress ?? null,
      ]
    );
  } catch (error) {
    console.error('Failed to record system log:', error);
  }
};

export const getSystemLogsService = async (filters: {
  action?: string;
  entityType?: string;
  search?: string;
  page?: number;
  limit?: number;
}) => {
  const page = Math.max(filters.page ?? 1, 1);
  const limit = Math.min(Math.max(filters.limit ?? 50, 1), 200);
  const offset = (page - 1) * limit;

  const conditions: string[] = [];
  const values: Array<string | number> = [];

  if (filters.action && filters.action !== 'ALL') {
    conditions.push('action = ?');
    values.push(filters.action);
  }
  if (filters.entityType && filters.entityType !== 'ALL') {
    conditions.push('entity_type = ?');
    values.push(filters.entityType);
  }
  if (filters.search && filters.search.trim()) {
    const q = `%${filters.search.trim()}%`;
    conditions.push('(description LIKE ? OR user_name LIKE ? OR user_email LIKE ? OR action LIKE ?)');
    values.push(q, q, q, q);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const [rows] = await pool.query<any[]>(
    `SELECT id, user_id, user_name, user_email, user_role, action, entity_type, entity_id, description, ip_address, created_at
     FROM system_logs
     ${where}
     ORDER BY created_at DESC, id DESC
     LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );

  const [countRows] = await pool.query<any[]>(
    `SELECT COUNT(*) AS total FROM system_logs ${where}`,
    values
  );

  const total = Number(countRows[0]?.total || 0);

  return {
    data: rows,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};
