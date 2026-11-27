import { ResultSetHeader } from 'mysql2';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import { generateOrderCode } from '../utils/generate-order-code';
import type { OrderRow, OrderItemRow, PaymentRow, TicketCategoryRow, EventRow } from '../types/db.types';
import type { CreateOrderInput } from '../schemas/order.schema';

// ─── Helper: ambil order lengkap ─────────────────────────────────────────────
const getFullOrder = async (orderId: number) => {
  const [orders] = await pool.execute<OrderRow[]>(
    `SELECT o.id, o.order_code, o.total_amount, o.status, o.created_at, o.updated_at,
            o.user_id, u.name AS user_name, u.email AS user_email,
            p.id AS payment_id, p.payment_method, p.payment_status,
            p.payment_proof, p.verified_at, p.created_at AS payment_created_at
     FROM orders o
     JOIN users u ON o.user_id = u.id
     LEFT JOIN payments p ON o.id = p.order_id
     WHERE o.id = ?`,
    [orderId]
  );
  if (orders.length === 0) return null;

  const [items] = await pool.execute<OrderItemRow[]>(
    `SELECT oi.id, oi.quantity, oi.price, oi.subtotal,
            tc.id AS ticket_category_id, tc.name AS category_name,
            e.id AS event_id, e.title AS event_title, e.location, e.event_date
     FROM order_items oi
     JOIN ticket_categories tc ON oi.ticket_category_id = tc.id
     JOIN events e ON tc.event_id = e.id
     WHERE oi.order_id = ?`,
    [orderId]
  );

  const o = orders[0];
  return {
    id: o.id, orderCode: o.order_code,
    totalAmount: o.total_amount, status: o.status,
    createdAt: o.created_at, updatedAt: o.updated_at,
    user: { id: o.user_id, name: o.user_name, email: o.user_email },
    orderItems: items.map((i) => ({
      id: i.id, quantity: i.quantity, price: i.price, subtotal: i.subtotal,
      ticketCategory: {
        id: i.ticket_category_id, name: i.category_name,
        event: { id: i.event_id, title: i.event_title, location: i.location, eventDate: i.event_date },
      },
    })),
    payment: o.payment_id ? {
      id: o.payment_id, paymentMethod: o.payment_method,
      paymentStatus: o.payment_status, paymentProof: o.payment_proof,
      verifiedAt: o.verified_at, createdAt: o.payment_created_at,
    } : null,
  };
};

// ─── Create Order dengan MySQL Transaction ────────────────────────────────────
export const createOrderService = async (userId: number, data: CreateOrderInput) => {
  // Pre-validate di luar transaction (read-only)
  const categoryIds = data.items.map((i) => i.ticketCategoryId);
  const placeholders = categoryIds.map(() => '?').join(',');

  const [categories] = await pool.execute<TicketCategoryRow[]>(
    `SELECT tc.id, tc.name, tc.price, tc.quota, tc.sold, tc.held, tc.event_id,
            e.sale_status AS event_sale_status, e.lifecycle_status
     FROM ticket_categories tc
     JOIN events e ON tc.event_id = e.id
     WHERE tc.id IN (${placeholders})`,
    categoryIds
  );

  if (categories.length !== categoryIds.length)
    throw new AppError('Satu atau lebih kategori tiket tidak ditemukan', 404);

  // Semua dari event yang sama
  const eventIds = [...new Set(categories.map((c) => c.event_id))];
  if (eventIds.length > 1)
    throw new AppError('Semua tiket dalam satu order harus dari event yang sama', 400);

  if (categories[0].event_sale_status === 'CLOSED' || categories[0].lifecycle_status === 'cancelled' || categories[0].lifecycle_status === 'draft' || categories[0].lifecycle_status === 'finished')
    throw new AppError('Penjualan tiket event ini tidak tersedia atau sudah ditutup', 400);

  // ─── Transaction ─────────────────────────────────────────────────────────
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let totalAmount = 0;
    const itemData: Array<{ categoryId: number; quantity: number; price: number; subtotal: number }> = [];

    // Lock rows dan cek kuota (sisa = quota - sold - held)
    for (const item of data.items) {
      const [locked] = await conn.execute<TicketCategoryRow[]>(
        'SELECT id, name, price, quota, sold, held FROM ticket_categories WHERE id = ? FOR UPDATE',
        [item.ticketCategoryId]
      );
      if (locked.length === 0) throw new AppError(`Kategori ID ${item.ticketCategoryId} tidak ditemukan`, 404);

      const cat = locked[0];
      const available = Number(cat.quota) - Number(cat.sold) - Number(cat.held || 0);

      if (item.quantity > available)
        throw new AppError(`Kuota tidak mencukupi untuk "${cat.name}". Tersedia: ${Math.max(0, available)}`, 400);

      const price = Number(cat.price);
      const subtotal = price * item.quantity;
      totalAmount += subtotal;
      itemData.push({ categoryId: item.ticketCategoryId, quantity: item.quantity, price, subtotal });
    }

    // Buat order dengan batas tahan stok 15 menit (expired_at)
    const orderCode = generateOrderCode();
    const [orderResult] = await conn.execute<ResultSetHeader>(
      'INSERT INTO orders (order_code, user_id, total_amount, status, expired_at) VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 15 MINUTE))',
      [orderCode, userId, totalAmount, 'PENDING']
    );
    const orderId = orderResult.insertId;

    // Buat order items + tahan kuota (held = held + qty)
    for (const item of itemData) {
      await conn.execute(
        'INSERT INTO order_items (order_id, ticket_category_id, quantity, price, subtotal) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.categoryId, item.quantity, item.price, item.subtotal]
      );
      await conn.execute(
        'UPDATE ticket_categories SET held = held + ? WHERE id = ?',
        [item.quantity, item.categoryId]
      );
    }

    // Buat payment awal
    await conn.execute(
      'INSERT INTO payments (order_id, payment_method, payment_status) VALUES (?, ?, ?)',
      [orderId, 'TRANSFER', 'PENDING']
    );

    await conn.commit();
    return getFullOrder(orderId);

  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

// ─── GET semua orders (Admin) ─────────────────────────────────────────────────
export const getAllOrdersService = async () => {
  const [orders] = await pool.execute<OrderRow[]>(
    `SELECT o.id, o.order_code, o.total_amount, o.status, o.created_at,
            o.user_id, u.name AS user_name, u.email AS user_email,
            p.payment_status
     FROM orders o
     JOIN users u ON o.user_id = u.id
     LEFT JOIN payments p ON o.id = p.order_id
     ORDER BY o.created_at DESC`
  );
  return orders;
};

// ─── GET order by ID ──────────────────────────────────────────────────────────
export const getOrderByIdService = async (orderId: number, userId: number, role: string) => {
  const order = await getFullOrder(orderId);
  if (!order) throw new AppError('Order tidak ditemukan', 404);
  if (role.toUpperCase() !== 'ADMIN' && order.user.id !== userId)
    throw new AppError('Akses ditolak. Ini bukan order milik kamu', 403);
  return order;
};

// ─── GET riwayat order customer ───────────────────────────────────────────────
export const getMyOrdersService = async (userId: number) => {
  const [orders] = await pool.execute<OrderRow[]>(
    `SELECT o.id, o.order_code, o.total_amount, o.status, o.created_at,
            p.payment_status
     FROM orders o
     LEFT JOIN payments p ON o.id = p.order_id
     WHERE o.user_id = ?
     ORDER BY o.created_at DESC`,
    [userId]
  );
  return orders;
};

// ─── Upload bukti pembayaran (Customer) ──────────────────────────────────────
export const uploadPaymentProofService = async (
  orderId: number, userId: number, proofPath: string, paymentMethod: string
) => {
  const [orders] = await pool.execute<OrderRow[]>(
    'SELECT id, user_id, status FROM orders WHERE id = ?', [orderId]
  );
  if (orders.length === 0) throw new AppError('Order tidak ditemukan', 404);
  if (orders[0].user_id !== userId) throw new AppError('Akses ditolak', 403);
  if (orders[0].status !== 'PENDING')
    throw new AppError(`Order sudah dalam status "${orders[0].status}"`, 400);

  await pool.execute(
    'UPDATE payments SET payment_proof = ?, payment_method = ?, payment_status = ? WHERE order_id = ?',
    [proofPath, paymentMethod, 'PENDING', orderId]
  );
  await pool.execute(
    'UPDATE orders SET status = ? WHERE id = ?', ['PAID', orderId]
  );

  const [payments] = await pool.execute<PaymentRow[]>(
    'SELECT * FROM payments WHERE order_id = ?', [orderId]
  );
  return payments[0];
};

// ─── Verifikasi / Tolak pembayaran (Admin) ────────────────────────────────────
export const verifyPaymentService = async (
  orderId: number, action: 'VERIFY' | 'REJECT'
) => {
  const [orders] = await pool.execute<OrderRow[]>(
    `SELECT o.id, o.status, p.payment_status
     FROM orders o JOIN payments p ON o.id = p.order_id
     WHERE o.id = ?`,
    [orderId]
  );
  if (orders.length === 0) throw new AppError('Order tidak ditemukan', 404);
  if (orders[0].status !== 'PAID')
    throw new AppError(`Order belum dalam status PAID. Status saat ini: "${orders[0].status}"`, 400);

  if (action === 'VERIFY') {
    await pool.execute(
      'UPDATE payments SET payment_status = ?, verified_at = NOW() WHERE order_id = ?',
      ['VERIFIED', orderId]
    );
    await pool.execute('UPDATE orders SET status = ? WHERE id = ?', ['COMPLETED', orderId]);
    return { message: 'Pembayaran berhasil diverifikasi', orderStatus: 'COMPLETED' };
  } else {
    // REJECT — kembalikan kuota tiket
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      await conn.execute(
        'UPDATE payments SET payment_status = ? WHERE order_id = ?', ['REJECTED', orderId]
      );
      await conn.execute(
        'UPDATE orders SET status = ? WHERE id = ?', ['CANCELLED', orderId]
      );

      const [items] = await conn.execute<OrderItemRow[]>(
        'SELECT ticket_category_id, quantity FROM order_items WHERE order_id = ?', [orderId]
      );
      for (const item of items) {
        await conn.execute(
          'UPDATE ticket_categories SET sold = sold - ? WHERE id = ?',
          [item.quantity, item.ticket_category_id]
        );
      }

      await conn.commit();
      return { message: 'Pembayaran ditolak dan kuota dikembalikan', orderStatus: 'CANCELLED' };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
};
