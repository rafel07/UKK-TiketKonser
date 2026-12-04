import { ResultSetHeader } from 'mysql2';
import bcrypt from 'bcryptjs';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import { generateOrderCode } from '../utils/generate-order-code';
import { generateCryptographicQrToken, generateTicketCode } from '../utils/qr-token';
import { recordSystemLog } from './system-log.service';
import type { ActorInfo } from './artist.service';

export const getDashboardStatsService = async () => {
  const [stats] = await pool.execute<any>(
    `SELECT
      (SELECT COUNT(*) FROM users WHERE role IN ('USER', 'CUSTOMER')) AS total_customers,
      (SELECT COUNT(*) FROM users WHERE role IN ('ADMIN', 'SUPERADMIN')) AS total_admins,
      (SELECT COUNT(*) FROM artists) AS total_artists,
      (SELECT COUNT(*) FROM events) AS total_events,
      (SELECT COUNT(*) FROM ticket_categories) AS total_categories,
      (SELECT COUNT(*) FROM tickets) AS total_tickets_issued,
      COALESCE((SELECT SUM(total_amount) FROM orders WHERE status IN ('PAID', 'COMPLETED')), 0) AS total_revenue,
      (SELECT COUNT(*) FROM orders WHERE status IN ('PAID', 'COMPLETED')) AS total_transactions,
      COALESCE((SELECT SUM(oi.quantity) FROM order_items oi INNER JOIN orders o ON oi.order_id = o.id WHERE o.status IN ('PAID', 'COMPLETED')), 0) AS total_tickets_sold`
  );

  return stats[0];
};

export const getAllUsersService = async (
  page: number = 1,
  limit: number = 50,
  role?: string
) => {
  const offset = (page - 1) * limit;
  const conditions: string[] = [];
  const values: any[] = [];

  if (role && role !== 'ALL') {
    if (role.toUpperCase() === 'USER') {
      conditions.push("role IN ('USER', 'CUSTOMER')");
    } else {
      conditions.push('role = ?');
      values.push(role.toUpperCase());
    }
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [users] = await pool.query<any>(
    `SELECT id, name, email, phone, role, is_active, created_at, updated_at
     FROM users
     ${where}
     ORDER BY created_at DESC, id DESC
     LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );

  const [countResult] = await pool.query<any>(
    `SELECT COUNT(*) AS total FROM users ${where}`,
    values
  );

  const normalizedUsers = users.map((u: any) => ({
    ...u,
    role: u.role === 'CUSTOMER' ? 'USER' : u.role,
    is_active: Boolean(u.is_active),
  }));

  return {
    data: normalizedUsers,
    pagination: {
      total: Number(countResult[0]?.total || 0),
      page,
      limit,
      pages: Math.ceil(Number(countResult[0]?.total || 0) / limit),
    },
  };
};

export const createUserBySuperadminService = async (
  data: { name: string; email: string; password: string; phone?: string; role: 'SUPERADMIN' | 'ADMIN' | 'USER' },
  actor?: ActorInfo
) => {
  const [existing] = await pool.execute<any[]>(
    'SELECT id FROM users WHERE email = ?',
    [data.email.toLowerCase().trim()]
  );
  if (existing.length > 0) {
    throw new AppError('Email sudah terdaftar', 409);
  }

  const hashed = await bcrypt.hash(data.password, 12);
  const role = data.role || 'ADMIN';

  const [result] = await pool.execute<ResultSetHeader>(
    'INSERT INTO users (name, email, password, phone, role, is_active, is_verified) VALUES (?, ?, ?, ?, ?, TRUE, TRUE)',
    [data.name.trim(), data.email.toLowerCase().trim(), hashed, data.phone || null, role]
  );

  const [rows] = await pool.execute<any[]>(
    'SELECT id, name, email, phone, role, is_active, created_at FROM users WHERE id = ?',
    [result.insertId]
  );

  await recordSystemLog({
    userId: actor?.userId,
    userEmail: actor?.email,
    userRole: actor?.role,
    action: 'CREATE_USER',
    entityType: 'USER',
    entityId: result.insertId,
    description: `Superadmin membuat user baru: ${data.name} (${data.email}) dengan role ${role}`,
    ipAddress: actor?.ipAddress,
  });

  return {
    ...rows[0],
    is_active: Boolean(rows[0].is_active),
  };
};

export const updateUserBySuperadminService = async (
  userId: number,
  data: { name?: string; email?: string; phone?: string; role?: 'SUPERADMIN' | 'ADMIN' | 'USER'; is_active?: boolean; password?: string },
  actor?: ActorInfo
) => {
  const [existing] = await pool.execute<any[]>(
    'SELECT id, name, email, role FROM users WHERE id = ?',
    [userId]
  );
  if (existing.length === 0) {
    throw new AppError('User tidak ditemukan', 404);
  }

  const fields: string[] = [];
  const values: any[] = [];

  if (data.name !== undefined) {
    fields.push('name = ?');
    values.push(data.name.trim());
  }
  if (data.email !== undefined) {
    fields.push('email = ?');
    values.push(data.email.toLowerCase().trim());
  }
  if (data.phone !== undefined) {
    fields.push('phone = ?');
    values.push(data.phone || null);
  }
  if (data.role !== undefined) {
    if (actor?.userId === userId && data.role !== 'SUPERADMIN') {
      throw new AppError('Tidak dapat menurunkan role akun Superadmin sendiri', 400);
    }
    fields.push('role = ?');
    values.push(data.role);
  }
  if (data.is_active !== undefined) {
    if (actor?.userId === userId && !data.is_active) {
      throw new AppError('Tidak dapat menonaktifkan akun sendiri', 400);
    }
    fields.push('is_active = ?');
    values.push(data.is_active ? 1 : 0);
  }
  if (data.password && data.password.length >= 6) {
    const hashed = await bcrypt.hash(data.password, 12);
    fields.push('password = ?');
    values.push(hashed);
  }

  if (fields.length === 0) {
    throw new AppError('Tidak ada data user yang diperbarui', 400);
  }

  values.push(userId);
  await pool.execute(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);

  const [rows] = await pool.execute<any[]>(
    'SELECT id, name, email, phone, role, is_active, created_at FROM users WHERE id = ?',
    [userId]
  );

  await recordSystemLog({
    userId: actor?.userId,
    userEmail: actor?.email,
    userRole: actor?.role,
    action: 'UPDATE_USER',
    entityType: 'USER',
    entityId: userId,
    description: `Superadmin memperbarui data user: ${rows[0].email} (Role: ${rows[0].role})`,
    ipAddress: actor?.ipAddress,
  });

  return {
    ...rows[0],
    is_active: Boolean(rows[0].is_active),
  };
};

export const suspendUserService = async (userId: number, actor?: ActorInfo) => {
  if (actor?.userId === userId) {
    throw new AppError('Tidak dapat mensuspend akun Anda sendiri', 400);
  }

  const [rows] = await pool.execute<any[]>('SELECT id, email FROM users WHERE id = ?', [userId]);
  if (rows.length === 0) throw new AppError('User tidak ditemukan', 404);

  await pool.execute('UPDATE users SET is_active = FALSE WHERE id = ?', [userId]);

  await recordSystemLog({
    userId: actor?.userId,
    userEmail: actor?.email,
    userRole: actor?.role,
    action: 'SUSPEND_USER',
    entityType: 'USER',
    entityId: userId,
    description: `Superadmin menonaktifkan user: ${rows[0].email}`,
    ipAddress: actor?.ipAddress,
  });

  return { success: true, message: 'User berhasil dinonaktifkan' };
};

export const activateUserService = async (userId: number, actor?: ActorInfo) => {
  const [rows] = await pool.execute<any[]>('SELECT id, email FROM users WHERE id = ?', [userId]);
  if (rows.length === 0) throw new AppError('User tidak ditemukan', 404);

  await pool.execute('UPDATE users SET is_active = TRUE WHERE id = ?', [userId]);

  await recordSystemLog({
    userId: actor?.userId,
    userEmail: actor?.email,
    userRole: actor?.role,
    action: 'ACTIVATE_USER',
    entityType: 'USER',
    entityId: userId,
    description: `Superadmin mengaktifkan user: ${rows[0].email}`,
    ipAddress: actor?.ipAddress,
  });

  return { success: true, message: 'User berhasil diaktifkan' };
};

export const deleteUserService = async (userId: number, actor?: ActorInfo) => {
  if (actor?.userId === userId) {
    throw new AppError('Tidak dapat menghapus akun Anda sendiri', 400);
  }

  const [rows] = await pool.execute<any[]>('SELECT id, email, role FROM users WHERE id = ?', [userId]);
  if (rows.length === 0) throw new AppError('User tidak ditemukan', 404);

  const [orderCheck] = await pool.execute<any[]>('SELECT COUNT(*) AS cnt FROM orders WHERE user_id = ?', [userId]);
  if (Number(orderCheck[0]?.cnt || 0) > 0) {
    throw new AppError('User tidak dapat dihapus karena memiliki riwayat pesanan tiket. Nonaktifkan saja akun ini.', 400);
  }

  await pool.execute('DELETE FROM users WHERE id = ?', [userId]);

  await recordSystemLog({
    userId: actor?.userId,
    userEmail: actor?.email,
    userRole: actor?.role,
    action: 'DELETE_USER',
    entityType: 'USER',
    entityId: userId,
    description: `Superadmin menghapus user: ${rows[0].email}`,
    ipAddress: actor?.ipAddress,
  });
};

export const getAllAdminTicketsService = async (eventId?: number, status?: string) => {
  const conditions: string[] = [];
  const values: any[] = [];

  if (eventId) {
    conditions.push('t.event_id = ?');
    values.push(eventId);
  }
  if (status && status !== 'ALL') {
    conditions.push('t.status = ?');
    values.push(status.toUpperCase());
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const [rows] = await pool.query<any[]>(
    `SELECT t.id, t.ticket_code, t.qr_token, t.holder_name, t.status, t.used_at, t.created_at,
            t.order_id, t.event_id, t.user_id, t.ticket_category_id,
            o.order_code, o.status AS order_status,
            e.title AS event_title, e.location, e.event_date,
            a.name AS artist_name,
            tc.name AS category_name, tc.price,
            u.name AS user_name, u.email AS user_email
     FROM tickets t
     JOIN orders o ON t.order_id = o.id
     JOIN events e ON t.event_id = e.id
     JOIN artists a ON e.artist_id = a.id
     JOIN ticket_categories tc ON t.ticket_category_id = tc.id
     JOIN users u ON t.user_id = u.id
     ${where}
     ORDER BY t.created_at DESC, t.id DESC`,
    values
  );

  return rows;
};

export const createAdminTicketService = async (
  data: { userId: number; ticketCategoryId: number; holderName?: string; quantity?: number },
  actor?: ActorInfo
) => {
  const qty = Math.max(1, Math.min(Number(data.quantity || 1), 10));
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [users] = await conn.execute<any[]>('SELECT id, name, email FROM users WHERE id = ?', [data.userId]);
    if (users.length === 0) throw new AppError('User pembeli tidak ditemukan', 404);

    const [cats] = await conn.execute<any[]>(
      `SELECT tc.id, tc.event_id, tc.name, tc.price, tc.quota, tc.sold, tc.held, e.title AS event_title
       FROM ticket_categories tc
       JOIN events e ON tc.event_id = e.id
       WHERE tc.id = ? FOR UPDATE`,
      [data.ticketCategoryId]
    );
    if (cats.length === 0) throw new AppError('Kategori tiket tidak ditemukan', 404);

    const cat = cats[0];
    const available = Number(cat.quota) - Number(cat.sold) - Number(cat.held);
    if (qty > available) {
      throw new AppError(`Kuota kategori "${cat.name}" tidak mencukupi. Tersisa: ${Math.max(0, available)}`, 400);
    }

    const totalAmount = Number(cat.price) * qty;
    const orderCode = generateOrderCode();
    const holderName = data.holderName?.trim() || users[0].name;

    const [orderRes] = await conn.execute<ResultSetHeader>(
      `INSERT INTO orders (order_code, user_id, buyer_name, buyer_email, total_amount, payment_method, status, paid_at)
       VALUES (?, ?, ?, ?, ?, 'ADMIN_ISSUED', 'PAID', NOW())`,
      [orderCode, users[0].id, holderName, users[0].email, totalAmount]
    );
    const orderId = orderRes.insertId;

    await conn.execute(
      'INSERT INTO order_items (order_id, ticket_category_id, quantity, price, subtotal) VALUES (?, ?, ?, ?, ?)',
      [orderId, cat.id, qty, Number(cat.price), totalAmount]
    );

    await conn.execute(
      `INSERT INTO payments (order_id, payment_method, payment_gateway, payment_status, verified_at)
       VALUES (?, 'ADMIN_ISSUED', 'DIRECT', 'VERIFIED', NOW())`,
      [orderId]
    );

    await conn.execute('UPDATE ticket_categories SET sold = sold + ? WHERE id = ?', [qty, cat.id]);

    const createdTickets: any[] = [];
    for (let i = 0; i < qty; i++) {
      const ticketCode = generateTicketCode();
      const qrToken = generateCryptographicQrToken();
      const [tRes] = await conn.execute<ResultSetHeader>(
        `INSERT INTO tickets (ticket_code, order_id, event_id, user_id, ticket_category_id, holder_name, status, qr_token)
         VALUES (?, ?, ?, ?, ?, ?, 'VALID', ?)`,
        [ticketCode, orderId, cat.event_id, users[0].id, cat.id, holderName, qrToken]
      );
      createdTickets.push({ id: tRes.insertId, ticket_code: ticketCode });
    }

    await conn.commit();

    await recordSystemLog({
      userId: actor?.userId,
      userEmail: actor?.email,
      userRole: actor?.role,
      action: 'CREATE_TICKET',
      entityType: 'TICKET',
      entityId: createdTickets[0]?.ticket_code,
      description: `Menerbitkan ${qty} tiket manual (${cat.event_title} - ${cat.name}) untuk ${users[0].email}`,
      ipAddress: actor?.ipAddress,
    });

    return createdTickets;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

export const updateAdminTicketService = async (
  ticketId: number,
  data: { holderName?: string; status?: 'VALID' | 'USED' | 'CANCELLED' },
  actor?: ActorInfo
) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.execute<any[]>(
      'SELECT id, ticket_code, status, ticket_category_id FROM tickets WHERE id = ? FOR UPDATE',
      [ticketId]
    );
    if (rows.length === 0) throw new AppError('Tiket tidak ditemukan', 404);

    const existing = rows[0];
    const fields: string[] = [];
    const values: any[] = [];

    if (data.holderName !== undefined) {
      fields.push('holder_name = ?');
      values.push(data.holderName.trim());
    }

    if (data.status !== undefined && data.status !== existing.status) {
      fields.push('status = ?');
      values.push(data.status);

      if (data.status === 'USED') {
        fields.push('used_at = NOW()');
      } else if (data.status === 'VALID') {
        fields.push('used_at = NULL');
      }

      if (existing.status !== 'CANCELLED' && data.status === 'CANCELLED') {
        await conn.execute(
          'UPDATE ticket_categories SET sold = GREATEST(0, CAST(sold AS SIGNED) - 1) WHERE id = ?',
          [existing.ticket_category_id]
        );
      } else if (existing.status === 'CANCELLED' && data.status !== 'CANCELLED') {
        await conn.execute(
          'UPDATE ticket_categories SET sold = sold + 1 WHERE id = ?',
          [existing.ticket_category_id]
        );
      }
    }

    if (fields.length === 0) throw new AppError('Tidak ada data tiket yang diperbarui', 400);

    values.push(ticketId);
    await conn.execute(`UPDATE tickets SET ${fields.join(', ')} WHERE id = ?`, values);

    await conn.commit();

    const [updatedRows] = await pool.execute<any[]>('SELECT * FROM tickets WHERE id = ?', [ticketId]);

    await recordSystemLog({
      userId: actor?.userId,
      userEmail: actor?.email,
      userRole: actor?.role,
      action: 'UPDATE_TICKET',
      entityType: 'TICKET',
      entityId: existing.ticket_code,
      description: `Memperbarui tiket ${existing.ticket_code} (Status: ${updatedRows[0].status})`,
      ipAddress: actor?.ipAddress,
    });

    return updatedRows[0];
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

export const deleteAdminTicketService = async (ticketId: number, actor?: ActorInfo) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.execute<any[]>(
      'SELECT id, ticket_code, status, ticket_category_id FROM tickets WHERE id = ? FOR UPDATE',
      [ticketId]
    );
    if (rows.length === 0) throw new AppError('Tiket tidak ditemukan', 404);

    const existing = rows[0];
    if (existing.status !== 'CANCELLED') {
      await conn.execute(
        'UPDATE ticket_categories SET sold = GREATEST(0, CAST(sold AS SIGNED) - 1) WHERE id = ?',
        [existing.ticket_category_id]
      );
    }

    await conn.execute('DELETE FROM tickets WHERE id = ?', [ticketId]);
    await conn.commit();

    await recordSystemLog({
      userId: actor?.userId,
      userEmail: actor?.email,
      userRole: actor?.role,
      action: 'DELETE_TICKET',
      entityType: 'TICKET',
      entityId: existing.ticket_code,
      description: `Menghapus tiket ${existing.ticket_code}`,
      ipAddress: actor?.ipAddress,
    });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

export const updateOrderStatusByAdminService = async (
  orderId: number,
  status: 'PAID' | 'CANCELLED',
  actor?: ActorInfo
) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [orders] = await conn.execute<any[]>(
      'SELECT id, order_code, user_id, buyer_name, status FROM orders WHERE id = ? FOR UPDATE',
      [orderId]
    );
    if (orders.length === 0) throw new AppError('Order tidak ditemukan', 404);
    const order = orders[0];

    if (order.status === status) {
      await conn.commit();
      return { orderId, status };
    }

    const [items] = await conn.execute<any[]>(
      `SELECT oi.ticket_category_id, oi.quantity, tc.event_id
       FROM order_items oi
       JOIN ticket_categories tc ON oi.ticket_category_id = tc.id
       WHERE oi.order_id = ?`,
      [order.id]
    );

    if (status === 'PAID' && order.status === 'PENDING') {
      await conn.execute("UPDATE orders SET status = 'PAID', paid_at = NOW() WHERE id = ?", [order.id]);
      await conn.execute("UPDATE payments SET payment_status = 'VERIFIED', verified_at = NOW() WHERE order_id = ?", [order.id]);

      for (const item of items) {
        await conn.execute(
          'UPDATE ticket_categories SET held = GREATEST(0, CAST(held AS SIGNED) - ?), sold = sold + ? WHERE id = ?',
          [item.quantity, item.quantity, item.ticket_category_id]
        );
        for (let i = 0; i < Number(item.quantity); i++) {
          await conn.execute(
            `INSERT INTO tickets (ticket_code, order_id, event_id, user_id, ticket_category_id, holder_name, status, qr_token)
             VALUES (?, ?, ?, ?, ?, ?, 'VALID', ?)`,
            [generateTicketCode(), order.id, item.event_id, order.user_id, item.ticket_category_id, order.buyer_name || null, generateCryptographicQrToken()]
          );
        }
      }
    } else if (status === 'CANCELLED') {
      await conn.execute("UPDATE orders SET status = 'CANCELLED' WHERE id = ?", [order.id]);
      await conn.execute("UPDATE payments SET payment_status = 'CANCELLED' WHERE order_id = ?", [order.id]);

      if (order.status === 'PENDING') {
        for (const item of items) {
          await conn.execute(
            'UPDATE ticket_categories SET held = GREATEST(0, CAST(held AS SIGNED) - ?) WHERE id = ?',
            [item.quantity, item.ticket_category_id]
          );
        }
      } else if (order.status === 'PAID' || order.status === 'COMPLETED') {
        const [activeTickets] = await conn.execute<any[]>(
          "SELECT id, ticket_category_id FROM tickets WHERE order_id = ? AND status != 'CANCELLED'",
          [order.id]
        );
        for (const t of activeTickets) {
          await conn.execute(
            'UPDATE ticket_categories SET sold = GREATEST(0, CAST(sold AS SIGNED) - 1) WHERE id = ?',
            [t.ticket_category_id]
          );
        }
        await conn.execute("UPDATE tickets SET status = 'CANCELLED' WHERE order_id = ?", [order.id]);
      }
    }

    await conn.commit();

    await recordSystemLog({
      userId: actor?.userId,
      userEmail: actor?.email,
      userRole: actor?.role,
      action: 'UPDATE_ORDER',
      entityType: 'ORDER',
      entityId: order.order_code,
      description: `Mengubah status order ${order.order_code} menjadi ${status}`,
      ipAddress: actor?.ipAddress,
    });

    return { orderId: order.id, orderCode: order.order_code, status };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

export const getSelectableBuyersService = async () => {
  const [rows] = await pool.execute<any[]>(
    "SELECT id, name, email, role FROM users WHERE is_active = TRUE ORDER BY name ASC"
  );
  return rows;
};
