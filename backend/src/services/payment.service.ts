import crypto from 'crypto';
import { PoolConnection } from 'mysql2/promise';
import { snap, coreApi } from '../config/midtrans';
import { env } from '../config/env';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import { generateCryptographicQrToken, generateTicketCode } from '../utils/qr-token';

export interface CreateMidtransPaymentInput {
  orderId: number;
  orderCode: string;
  totalAmount?: number;
  itemDetails?: Array<{
    id: string;
    price: number;
    quantity: number;
    name: string;
  }>;
  customerDetails: {
    userId: number;
    name: string;
    email: string;
  };
}

export interface MidtransNotificationPayload {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key?: string;
  transaction_status: string;
  transaction_id?: string;
  fraud_status?: string;
  payment_type?: string;
  transaction_time?: string;
}

/**
 * Verify Midtrans SHA-512 webhook signature:
 * SHA512(order_id + status_code + gross_amount + serverKey)
 */
export const verifyMidtransSignature = (payload: MidtransNotificationPayload): boolean => {
  const serverKey = env.MIDTRANS_SERVER_KEY;
  if (!serverKey) {
    // In production, server key is mandatory; in local dev without key, fail closed if signature_key is missing
    if (env.NODE_ENV === 'production') return false;
    return true;
  }

  if (!payload.signature_key) return false;

  const raw = `${payload.order_id}${payload.status_code}${payload.gross_amount}${serverKey}`;
  const expected = crypto.createHash('sha512').update(raw).digest('hex');

  const sigBuf = Buffer.from(payload.signature_key, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;

  return crypto.timingSafeEqual(sigBuf, expBuf);
};

/**
 * Shared transactional helper: convert held stock to sold, issue cryptographic QR tickets,
 * and mark event sold_out if all categories have 0 remaining slots.
 */
export const settleOrderAndIssueTicketsTx = async (
  conn: PoolConnection,
  order: { id: number; user_id: number; order_code: string },
  transactionId?: string
): Promise<Array<{ id: number; ticketCode: string; qrToken: string; categoryId: number }>> => {
  await conn.execute(
    `UPDATE orders SET status = 'PAID', paid_at = NOW(), updated_at = NOW() WHERE id = ?`,
    [order.id]
  );

  await conn.execute(
    `UPDATE payments
     SET payment_status = 'VERIFIED',
         verified_at = NOW(),
         transaction_id = COALESCE(?, transaction_id),
         updated_at = NOW()
     WHERE order_id = ?`,
    [transactionId || null, order.id]
  );

  const [items] = await conn.execute<any[]>(
    `SELECT oi.ticket_category_id, oi.quantity, tc.event_id
     FROM order_items oi
     JOIN ticket_categories tc ON oi.ticket_category_id = tc.id
     WHERE oi.order_id = ?`,
    [order.id]
  );

  const issuedTickets: Array<{ id: number; ticketCode: string; qrToken: string; categoryId: number }> = [];
  let eventId: number | null = null;

  for (const item of items) {
    eventId = item.event_id;

    // Lock category row and move held -> sold
    await conn.execute(
      `SELECT id FROM ticket_categories WHERE id = ? FOR UPDATE`,
      [item.ticket_category_id]
    );

    await conn.execute(
      `UPDATE ticket_categories
       SET held = GREATEST(0, CAST(held AS SIGNED) - ?),
           sold = sold + ?
       WHERE id = ?`,
      [item.quantity, item.quantity, item.ticket_category_id]
    );

    // Issue 1 ticket with unique cryptographic qr_token per quantity
    for (let i = 0; i < Number(item.quantity); i++) {
      const ticketCode = generateTicketCode();
      const qrToken = generateCryptographicQrToken();

      const [res] = await conn.execute<any>(
        `INSERT INTO tickets (ticket_code, order_id, event_id, user_id, ticket_category_id, status, qr_token)
         VALUES (?, ?, ?, ?, ?, 'active', ?)`,
        [ticketCode, order.id, item.event_id, order.user_id, item.ticket_category_id, qrToken]
      );

      issuedTickets.push({
        id: res.insertId,
        ticketCode,
        qrToken,
        categoryId: item.ticket_category_id,
      });
    }
  }

  // Check if event is now completely sold out (quota - sold - held <= 0 across all categories)
  if (eventId) {
    const [remainingRows] = await conn.execute<any[]>(
      `SELECT COALESCE(SUM(GREATEST(0, CAST(quota AS SIGNED) - CAST(sold AS SIGNED) - CAST(held AS SIGNED))), 0) AS remaining
       FROM ticket_categories
       WHERE event_id = ?`,
      [eventId]
    );
    const remaining = Number(remainingRows[0]?.remaining || 0);
    if (remaining <= 0) {
      await conn.execute(
        `UPDATE events SET lifecycle_status = 'sold_out', sale_status = 'CLOSED', updated_at = NOW() WHERE id = ?`,
        [eventId]
      );
    }
  }

  return issuedTickets;
};

/**
 * Create Midtrans Snap transaction using server-authoritative order total_amount from DB.
 */
export const createMidtransPaymentService = async (data: CreateMidtransPaymentInput) => {
  // Always read authoritative order & amount from DB (never trust client price/total)
  const [orders] = await pool.execute<any[]>(
    `SELECT id, order_code, user_id, total_amount, status, expired_at FROM orders WHERE id = ?`,
    [data.orderId]
  );
  if (orders.length === 0) {
    throw new AppError('Order tidak ditemukan', 404);
  }

  const order = orders[0];
  if (order.user_id !== data.customerDetails.userId) {
    throw new AppError('Akses ditolak. Order ini bukan milik Anda', 403);
  }
  if (order.status !== 'PENDING') {
    throw new AppError(`Order tidak dapat dibayar (status saat ini: ${order.status})`, 400);
  }
  if (order.expired_at && new Date(order.expired_at).getTime() < Date.now()) {
    throw new AppError('Waktu pembayaran order sudah habis (expired)', 400);
  }

  const [items] = await pool.execute<any[]>(
    `SELECT oi.ticket_category_id, oi.price, oi.quantity, tc.name
     FROM order_items oi
     JOIN ticket_categories tc ON oi.ticket_category_id = tc.id
     WHERE oi.order_id = ?`,
    [order.id]
  );

  const transactionParam = {
    transaction_details: {
      order_id: order.order_code,
      gross_amount: Math.round(Number(order.total_amount)),
    },
    item_details: items.map((it) => ({
      id: String(it.ticket_category_id),
      price: Math.round(Number(it.price)),
      quantity: Number(it.quantity),
      name: String(it.name).slice(0, 50),
    })),
    customer_details: {
      first_name: data.customerDetails.name.split(' ')[0],
      last_name: data.customerDetails.name.split(' ').slice(1).join(' '),
      email: data.customerDetails.email,
    },
  };

  try {
    const transaction = (await snap.createTransaction(transactionParam)) as any;

    await pool.execute(
      `UPDATE payments
       SET payment_method = 'MIDTRANS',
           payment_gateway = 'MIDTRANS',
           payment_status = 'PENDING',
           transaction_id = ?,
           transaction_time = NOW(),
           updated_at = NOW()
       WHERE order_id = ?`,
      [transaction.transaction_id || transaction.token, order.id]
    );

    return {
      token: transaction.token,
      redirectUrl: transaction.redirect_url,
      transactionId: transaction.transaction_id || transaction.token,
    };
  } catch (error) {
    console.error('Midtrans payment creation error:', error);
    throw new AppError('Gagal membuat transaksi pembayaran', 500);
  }
};

/**
 * Idempotent Midtrans Webhook processor with signature verification,
 * late-payment handling, and atomic ticket issuance.
 */
export const processMidtransWebhookService = async (payload: MidtransNotificationPayload) => {
  if (!verifyMidtransSignature(payload)) {
    throw new AppError('Signature webhook Midtrans tidak valid', 403);
  }

  const isSuccess =
    payload.transaction_status === 'settlement' ||
    (payload.transaction_status === 'capture' && (!payload.fraud_status || payload.fraud_status === 'accept'));

  const isFailure = ['deny', 'cancel', 'expire', 'failure'].includes(payload.transaction_status);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [orders] = await conn.execute<any[]>(
      `SELECT id, order_code, user_id, status FROM orders WHERE order_code = ? FOR UPDATE`,
      [payload.order_id]
    );

    if (orders.length === 0) {
      await conn.rollback();
      throw new AppError('Order tidak ditemukan', 404);
    }

    const order = orders[0];

    // Idempotency: ignore if already PAID or COMPLETED
    if (order.status === 'PAID' || order.status === 'COMPLETED') {
      await conn.commit();
      return { ignored: true, orderStatus: order.status, message: 'Order sudah dibayar (idempoten)' };
    }

    // Late payment after order expired -> flag for admin refund/review
    if (order.status === 'EXPIRED' && isSuccess) {
      await conn.execute(
        `UPDATE orders
         SET status = 'NEEDS_REFUND_REVIEW',
             refund_reason = 'Pembayaran diterima setelah batas waktu 15 menit berakhir',
             updated_at = NOW()
         WHERE id = ?`,
        [order.id]
      );
      await conn.execute(
        `UPDATE payments
         SET payment_status = 'VERIFIED',
             transaction_id = COALESCE(?, transaction_id),
             provider_response = ?,
             updated_at = NOW()
         WHERE order_id = ?`,
        [payload.transaction_id || null, JSON.stringify(payload), order.id]
      );
      await conn.commit();
      return {
        ignored: false,
        orderStatus: 'NEEDS_REFUND_REVIEW',
        message: 'Pembayaran diterima setelah order expired; ditandai untuk review/refund admin.',
      };
    }

    if (isSuccess && order.status === 'PENDING') {
      const tickets = await settleOrderAndIssueTicketsTx(conn, order, payload.transaction_id);
      await conn.commit();
      return {
        ignored: false,
        orderStatus: 'PAID',
        issuedTicketCount: tickets.length,
        tickets,
      };
    }

    if (isFailure && order.status === 'PENDING') {
      const nextOrderStatus = payload.transaction_status === 'expire' ? 'EXPIRED' : 'FAILED';
      await conn.execute(
        `UPDATE orders SET status = ?, updated_at = NOW() WHERE id = ?`,
        [nextOrderStatus, order.id]
      );
      await conn.execute(
        `UPDATE payments
         SET payment_status = 'REJECTED',
             provider_response = ?,
             updated_at = NOW()
         WHERE order_id = ?`,
        [JSON.stringify(payload), order.id]
      );

      // Release held stock
      const [items] = await conn.execute<any[]>(
        `SELECT ticket_category_id, quantity FROM order_items WHERE order_id = ?`,
        [order.id]
      );
      for (const item of items) {
        await conn.execute(
          `UPDATE ticket_categories
           SET held = GREATEST(0, CAST(held AS SIGNED) - ?)
           WHERE id = ?`,
          [item.quantity, item.ticket_category_id]
        );
      }

      await conn.commit();
      return { ignored: false, orderStatus: nextOrderStatus };
    }

    await conn.commit();
    return { ignored: true, orderStatus: order.status };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

export const verifyMidtransPaymentService = async (transactionId: string) => {
  try {
    const status = await (coreApi as any).transaction.status(transactionId);
    return await processMidtransWebhookService({
      order_id: status.order_id,
      status_code: status.status_code || '200',
      gross_amount: status.gross_amount || '0',
      signature_key: status.signature_key,
      transaction_status: status.transaction_status,
      transaction_id: status.transaction_id,
      fraud_status: status.fraud_status,
      transaction_time: status.transaction_time,
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error('Midtrans verification error:', error);
    throw new AppError('Gagal memverifikasi pembayaran', 500);
  }
};

export const getPaymentStatusService = async (transactionId: string, userId: number, role: string) => {
  const [payments] = await pool.execute<any[]>(
    `SELECT p.*, o.order_code, o.total_amount, o.status as order_status, o.user_id
     FROM payments p
     JOIN orders o ON p.order_id = o.id
     WHERE p.transaction_id = ?`,
    [transactionId]
  );

  if (payments.length === 0) {
    throw new AppError('Pembayaran tidak ditemukan', 404);
  }

  if (role.toUpperCase() !== 'ADMIN' && payments[0].user_id !== userId) {
    throw new AppError('Akses ditolak', 403);
  }

  return payments[0];
};
