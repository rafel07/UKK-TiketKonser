import { ResultSetHeader } from 'mysql2';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import { generateOrderCode } from '../utils/generate-order-code';
import { generateCryptographicQrToken, generateTicketCode } from '../utils/qr-token';
import type { OrderRow, OrderItemRow, PaymentRow, TicketCategoryRow } from '../types/db.types';
import type { CreateOrderInput } from '../schemas/order.schema';
import { recordSystemLog } from './system-log.service';
import type { ActorInfo } from './artist.service';

export const getFullOrder = async (orderIdOrCode: number | string) => {
  const isNumeric = typeof orderIdOrCode === 'number' || /^\d+$/.test(String(orderIdOrCode));
  const [orders] = await pool.execute<OrderRow[]>(
    `SELECT o.id, o.order_code, o.buyer_name, o.buyer_email, o.buyer_phone,
            o.total_amount, o.payment_method, o.status, o.expired_at, o.paid_at,
            o.created_at, o.updated_at, o.user_id,
            u.name AS user_name, u.email AS user_email, u.phone AS user_phone,
            p.id AS payment_id, p.payment_method AS payment_tbl_method, p.payment_status,
            p.payment_proof, p.transaction_id, p.verified_at, p.created_at AS payment_created_at
     FROM orders o
     JOIN users u ON o.user_id = u.id
     LEFT JOIN payments p ON o.id = p.order_id
     WHERE ${isNumeric ? 'o.id = ?' : 'o.order_code = ?'}`,
    [isNumeric ? Number(orderIdOrCode) : String(orderIdOrCode)]
  );
  if (orders.length === 0) return null;

  const o = orders[0];

  const [items] = await pool.execute<OrderItemRow[]>(
    `SELECT oi.id, oi.quantity, oi.price, oi.subtotal,
            tc.id AS ticket_category_id, tc.name AS category_name,
            e.id AS event_id, e.title AS event_title, e.location, e.city, e.event_date, e.image AS event_image,
            a.name AS artist_name
     FROM order_items oi
     JOIN ticket_categories tc ON oi.ticket_category_id = tc.id
     JOIN events e ON tc.event_id = e.id
     JOIN artists a ON e.artist_id = a.id
     WHERE oi.order_id = ?`,
    [o.id]
  );

  const [tickets] = await pool.execute<any[]>(
    `SELECT t.id, t.ticket_code, t.qr_token, t.holder_name, t.status, t.used_at, t.created_at,
            tc.name AS category_name, tc.price
     FROM tickets t
     JOIN ticket_categories tc ON t.ticket_category_id = tc.id
     WHERE t.order_id = ?
     ORDER BY t.id ASC`,
    [o.id]
  );

  return {
    id: o.id,
    orderCode: o.order_code,
    totalAmount: Number(o.total_amount),
    paymentMethod: o.payment_method || o.payment_tbl_method || 'QRIS',
    status: o.status,
    expiredAt: o.expired_at,
    paidAt: o.paid_at,
    createdAt: o.created_at,
    updatedAt: o.updated_at,
    buyer: {
      name: o.buyer_name || o.user_name,
      email: o.buyer_email || o.user_email,
      phone: o.buyer_phone || o.user_phone || '',
    },
    user: { id: o.user_id, name: o.user_name, email: o.user_email },
    orderItems: items.map((i) => ({
      id: i.id,
      quantity: i.quantity,
      price: Number(i.price),
      subtotal: Number(i.subtotal),
      ticketCategory: {
        id: i.ticket_category_id,
        name: i.category_name,
        event: {
          id: i.event_id,
          title: i.event_title,
          location: i.location,
          city: (i as any).city,
          eventDate: i.event_date,
          image: (i as any).event_image,
          artistName: (i as any).artist_name,
        },
      },
    })),
    payment: o.payment_id
      ? {
          id: o.payment_id,
          paymentMethod: o.payment_tbl_method,
          paymentStatus: o.payment_status,
          paymentProof: o.payment_proof,
          transactionId: (o as any).transaction_id,
          verifiedAt: o.verified_at,
          createdAt: (o as any).payment_created_at,
        }
      : null,
    tickets,
  };
};

export const createOrderService = async (userId: number, data: CreateOrderInput, actor?: ActorInfo) => {
  const categoryIds = data.items.map((i) => i.ticketCategoryId);
  const placeholders = categoryIds.map(() => '?').join(',');

  const [categories] = await pool.execute<TicketCategoryRow[]>(
    `SELECT tc.id, tc.name, tc.price, tc.quota, tc.sold, tc.held, tc.event_id,
            e.sale_status AS event_sale_status, e.lifecycle_status, e.title AS event_title
     FROM ticket_categories tc
     JOIN events e ON tc.event_id = e.id
     WHERE tc.id IN (${placeholders})`,
    categoryIds
  );

  if (categories.length !== new Set(categoryIds).size) {
    throw new AppError('Satu atau lebih kategori tiket tidak ditemukan', 404);
  }

  const eventIds = [...new Set(categories.map((c) => c.event_id))];
  if (eventIds.length > 1) {
    throw new AppError('Semua tiket dalam satu order harus dari event yang sama', 400);
  }

  if (
    categories[0].event_sale_status === 'CLOSED' ||
    ['cancelled', 'draft', 'finished'].includes(String(categories[0].lifecycle_status || ''))
  ) {
    throw new AppError('Penjualan tiket event ini tidak tersedia atau sudah ditutup', 400);
  }

  const [userRows] = await pool.execute<any[]>(
    'SELECT id, name, email, phone FROM users WHERE id = ?',
    [userId]
  );
  if (userRows.length === 0) throw new AppError('User tidak ditemukan', 404);
  const buyerUser = userRows[0];

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let totalAmount = 0;
    const itemData: Array<{ categoryId: number; quantity: number; price: number; subtotal: number }> = [];

    for (const item of data.items) {
      const [locked] = await conn.execute<TicketCategoryRow[]>(
        'SELECT id, name, price, quota, sold, held FROM ticket_categories WHERE id = ? FOR UPDATE',
        [item.ticketCategoryId]
      );
      if (locked.length === 0) {
        throw new AppError(`Kategori ID ${item.ticketCategoryId} tidak ditemukan`, 404);
      }

      const cat = locked[0];
      const available = Number(cat.quota) - Number(cat.sold) - Number(cat.held || 0);

      if (item.quantity > available) {
        throw new AppError(
          `Kuota tidak mencukupi untuk "${cat.name}". Tersedia: ${Math.max(0, available)}`,
          400
        );
      }

      const price = Number(cat.price);
      const subtotal = price * item.quantity;
      totalAmount += subtotal;
      itemData.push({ categoryId: item.ticketCategoryId, quantity: item.quantity, price, subtotal });
    }

    const orderCode = generateOrderCode();
    const paymentMethod = data.paymentMethod || 'QRIS';
    const buyerName = data.buyerName || buyerUser.name;
    const buyerEmail = data.buyerEmail || buyerUser.email;
    const buyerPhone = data.buyerPhone || buyerUser.phone || null;

    const [orderResult] = await conn.execute<ResultSetHeader>(
      `INSERT INTO orders (order_code, user_id, buyer_name, buyer_email, buyer_phone, total_amount, payment_method, status, expired_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING', DATE_ADD(NOW(), INTERVAL 15 MINUTE))`,
      [orderCode, userId, buyerName, buyerEmail, buyerPhone, totalAmount, paymentMethod]
    );
    const orderId = orderResult.insertId;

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

    await conn.execute(
      `INSERT INTO payments (order_id, payment_method, payment_gateway, payment_status, transaction_id)
       VALUES (?, ?, 'DIRECT', 'PENDING', ?)`,
      [orderId, paymentMethod, `TRX-${Date.now()}`]
    );

    await conn.commit();

    await recordSystemLog({
      userId,
      userName: buyerUser.name,
      userEmail: buyerUser.email,
      userRole: actor?.role || 'USER',
      action: 'CREATE_ORDER',
      entityType: 'ORDER',
      entityId: orderCode,
      description: `Membuat pesanan ${orderCode} untuk event "${categories[0].event_title}" (Total: Rp ${totalAmount})`,
      ipAddress: actor?.ipAddress,
    });

    return getFullOrder(orderId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

export const confirmOrderPaymentService = async (
  orderIdOrCode: string,
  userId: number,
  paymentMethod?: string,
  actor?: ActorInfo
) => {
  const isNumeric = /^\d+$/.test(orderIdOrCode);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [orders] = await conn.execute<any[]>(
      `SELECT id, order_code, user_id, buyer_name, status, payment_method
       FROM orders
       WHERE ${isNumeric ? 'id = ?' : 'order_code = ?'}
       FOR UPDATE`,
      [isNumeric ? Number(orderIdOrCode) : orderIdOrCode]
    );

    if (orders.length === 0) throw new AppError('Order tidak ditemukan', 404);

    const order = orders[0];
    if (order.user_id !== userId) {
      throw new AppError('Akses ditolak. Order ini bukan milik Anda', 403);
    }

    if (order.status === 'PAID' || order.status === 'COMPLETED') {
      await conn.commit();
      return getFullOrder(order.id);
    }

    if (order.status !== 'PENDING') {
      throw new AppError(`Order tidak dapat dibayar karena berstatus ${order.status}`, 400);
    }

    const chosenMethod = paymentMethod || order.payment_method || 'QRIS';
    const trxId = `TRX-${Date.now()}`;

    await conn.execute(
      `UPDATE orders SET status = 'PAID', payment_method = ?, paid_at = NOW(), updated_at = NOW() WHERE id = ?`,
      [chosenMethod, order.id]
    );

    await conn.execute(
      `UPDATE payments
       SET payment_method = ?, payment_status = 'VERIFIED', transaction_id = COALESCE(transaction_id, ?), transaction_time = NOW(), verified_at = NOW()
       WHERE order_id = ?`,
      [chosenMethod, trxId, order.id]
    );

    const [items] = await conn.execute<any[]>(
      `SELECT oi.ticket_category_id, oi.quantity, tc.event_id
       FROM order_items oi
       JOIN ticket_categories tc ON oi.ticket_category_id = tc.id
       WHERE oi.order_id = ?`,
      [order.id]
    );

    let eventId: number | null = null;
    for (const item of items) {
      eventId = item.event_id;
      await conn.execute('SELECT id FROM ticket_categories WHERE id = ? FOR UPDATE', [item.ticket_category_id]);
      await conn.execute(
        `UPDATE ticket_categories
         SET held = GREATEST(0, CAST(held AS SIGNED) - ?),
             sold = sold + ?
         WHERE id = ?`,
        [item.quantity, item.quantity, item.ticket_category_id]
      );

      for (let i = 0; i < Number(item.quantity); i++) {
        const ticketCode = generateTicketCode();
        const qrToken = generateCryptographicQrToken();
        await conn.execute(
          `INSERT INTO tickets (ticket_code, order_id, event_id, user_id, ticket_category_id, holder_name, status, qr_token)
           VALUES (?, ?, ?, ?, ?, ?, 'VALID', ?)`,
          [ticketCode, order.id, item.event_id, order.user_id, item.ticket_category_id, order.buyer_name || null, qrToken]
        );
      }
    }

    if (eventId) {
      const [remRows] = await conn.execute<any[]>(
        `SELECT COALESCE(SUM(GREATEST(0, CAST(quota AS SIGNED) - CAST(sold AS SIGNED) - CAST(held AS SIGNED))), 0) AS remaining
         FROM ticket_categories
         WHERE event_id = ?`,
        [eventId]
      );
      if (Number(remRows[0]?.remaining || 0) <= 0) {
        await conn.execute(
          `UPDATE events SET lifecycle_status = 'sold_out', sale_status = 'CLOSED' WHERE id = ?`,
          [eventId]
        );
      }
    }

    await conn.commit();

    await recordSystemLog({
      userId,
      userEmail: actor?.email,
      userRole: actor?.role || 'USER',
      action: 'PAYMENT_PAID',
      entityType: 'ORDER',
      entityId: order.order_code,
      description: `Pembayaran order ${order.order_code} berhasil dikonfirmasi (${chosenMethod}) dan e-ticket diterbitkan`,
      ipAddress: actor?.ipAddress,
    });

    return getFullOrder(order.id);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

export const cancelOrderService = async (orderIdOrCode: string, userId: number, actor?: ActorInfo) => {
  const isNumeric = /^\d+$/.test(orderIdOrCode);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [orders] = await conn.execute<any[]>(
      `SELECT id, order_code, user_id, status FROM orders WHERE ${isNumeric ? 'id = ?' : 'order_code = ?'} FOR UPDATE`,
      [isNumeric ? Number(orderIdOrCode) : orderIdOrCode]
    );
    if (orders.length === 0) throw new AppError('Order tidak ditemukan', 404);
    const order = orders[0];

    if (order.user_id !== userId) throw new AppError('Akses ditolak', 403);
    if (order.status !== 'PENDING') throw new AppError('Hanya order PENDING yang bisa dibatalkan', 400);

    await conn.execute("UPDATE orders SET status = 'CANCELLED' WHERE id = ?", [order.id]);
    await conn.execute("UPDATE payments SET payment_status = 'CANCELLED' WHERE order_id = ?", [order.id]);

    const [items] = await conn.execute<OrderItemRow[]>(
      'SELECT ticket_category_id, quantity FROM order_items WHERE order_id = ?',
      [order.id]
    );
    for (const item of items) {
      await conn.execute(
        'UPDATE ticket_categories SET held = GREATEST(0, CAST(held AS SIGNED) - ?) WHERE id = ?',
        [item.quantity, item.ticket_category_id]
      );
    }

    await conn.commit();

    await recordSystemLog({
      userId,
      userEmail: actor?.email,
      userRole: actor?.role || 'USER',
      action: 'CANCEL_ORDER',
      entityType: 'ORDER',
      entityId: order.order_code,
      description: `Membatalkan order ${order.order_code}`,
      ipAddress: actor?.ipAddress,
    });

    return getFullOrder(order.id);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

export const getAllOrdersService = async () => {
  const [orders] = await pool.execute<OrderRow[]>(
    `SELECT o.id, o.order_code, o.buyer_name, o.buyer_email, o.total_amount, o.payment_method, o.status, o.paid_at, o.created_at,
            o.user_id, u.name AS user_name, u.email AS user_email,
            p.payment_status
     FROM orders o
     JOIN users u ON o.user_id = u.id
     LEFT JOIN payments p ON o.id = p.order_id
     ORDER BY o.created_at DESC`
  );

  const enriched = await Promise.all(
    orders.map(async (o) => {
      const [items] = await pool.execute<any[]>(
        `SELECT oi.quantity, oi.price, oi.subtotal, tc.name AS category_name, e.title AS event_title
         FROM order_items oi
         JOIN ticket_categories tc ON oi.ticket_category_id = tc.id
         JOIN events e ON tc.event_id = e.id
         WHERE oi.order_id = ?`,
        [o.id]
      );
      return {
        ...o,
        total_amount: Number(o.total_amount),
        items,
      };
    })
  );

  return enriched;
};

export const getOrderByIdService = async (orderIdOrCode: string, userId: number, role: string) => {
  const order = await getFullOrder(orderIdOrCode);
  if (!order) throw new AppError('Order tidak ditemukan', 404);
  const upperRole = role.toUpperCase();
  if (upperRole !== 'ADMIN' && upperRole !== 'SUPERADMIN' && order.user.id !== userId) {
    throw new AppError('Akses ditolak. Ini bukan order milik Anda', 403);
  }
  return order;
};

export const getMyOrdersService = async (userId: number) => {
  const [orders] = await pool.execute<OrderRow[]>(
    `SELECT o.id, o.order_code, o.total_amount, o.payment_method, o.status, o.paid_at, o.expired_at, o.created_at,
            p.payment_status
     FROM orders o
     LEFT JOIN payments p ON o.id = p.order_id
     WHERE o.user_id = ?
     ORDER BY o.created_at DESC`,
    [userId]
  );

  const enriched = await Promise.all(
    orders.map(async (o) => {
      const [items] = await pool.execute<any[]>(
        `SELECT oi.id, oi.quantity, oi.price, oi.subtotal,
                tc.name AS category_name, e.id AS event_id, e.title AS event_title, e.location, e.event_date, e.image AS event_image
         FROM order_items oi
         JOIN ticket_categories tc ON oi.ticket_category_id = tc.id
         JOIN events e ON tc.event_id = e.id
         WHERE oi.order_id = ?`,
        [o.id]
      );
      return {
        id: o.id,
        orderCode: o.order_code,
        totalAmount: Number(o.total_amount),
        paymentMethod: o.payment_method || 'QRIS',
        status: o.status,
        paymentStatus: o.payment_status,
        paidAt: o.paid_at,
        expiredAt: o.expired_at,
        createdAt: o.created_at,
        items,
      };
    })
  );

  return enriched;
};

export const uploadPaymentProofService = async (
  orderId: number,
  userId: number,
  proofPath: string,
  paymentMethod: string
) => {
  const [orders] = await pool.execute<OrderRow[]>(
    'SELECT id, user_id, status FROM orders WHERE id = ?',
    [orderId]
  );
  if (orders.length === 0) throw new AppError('Order tidak ditemukan', 404);
  if (orders[0].user_id !== userId) throw new AppError('Akses ditolak', 403);
  if (orders[0].status !== 'PENDING') {
    throw new AppError(`Order sudah dalam status "${orders[0].status}"`, 400);
  }

  await pool.execute(
    'UPDATE payments SET payment_proof = ?, payment_method = ?, payment_status = ? WHERE order_id = ?',
    [proofPath, paymentMethod, 'PENDING', orderId]
  );

  const [payments] = await pool.execute<PaymentRow[]>(
    'SELECT * FROM payments WHERE order_id = ?',
    [orderId]
  );
  return payments[0];
};
