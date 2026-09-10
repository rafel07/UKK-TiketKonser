import { snap, coreApi } from '../config/midtrans';
import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';
import type { ResultSetHeader } from 'mysql2';

export interface CreateMidtransPaymentInput {
  orderId: number;
  orderCode: string;
  totalAmount: number;
  itemDetails: Array<{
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

// Buat Midtrans transaction dan dapatkan payment URL
export const createMidtransPaymentService = async (data: CreateMidtransPaymentInput) => {
  const transactionParam = {
    transaction_details: {
      order_id: data.orderCode,
      gross_amount: data.totalAmount,
    },
    item_details: data.itemDetails,
    customer_details: {
      first_name: data.customerDetails.name.split(' ')[0],
      last_name: data.customerDetails.name.split(' ').slice(1).join(' '),
      email: data.customerDetails.email,
    },
  };

  try {
    // Create transaction di Midtrans
    const transaction = await snap.createTransaction(transactionParam) as any;

    // Simpan payment record di database
    await pool.execute(
      `INSERT INTO payments (order_id, payment_method, payment_gateway, payment_status, transaction_id, transaction_time)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        data.orderId,
        'MIDTRANS',
        'MIDTRANS',
        'PENDING',
        transaction.transaction_id,
        new Date(),
      ]
    );

    return {
      token: transaction.token,
      redirectUrl: transaction.redirect_url,
      transactionId: transaction.transaction_id,
    };
  } catch (error) {
    console.error('Midtrans payment creation error:', error);
    throw new AppError('Gagal membuat transaksi pembayaran', 500);
  }
};

// Verifikasi status pembayaran dari Midtrans
export const verifyMidtransPaymentService = async (transactionId: string) => {
  try {
    const status = await (coreApi as any).transaction.status(transactionId);

    // Update payment status berdasarkan response dari Midtrans
    const paymentStatus = mapMidtransStatus(status.transaction_status);
    const orderStatus = mapMidtransStatusToOrderStatus(status.transaction_status);

    const [paymentResult] = await pool.execute<any>(
      `UPDATE payments 
       SET payment_status = ?, transaction_time = ?, updated_at = NOW()
       WHERE transaction_id = ?`,
      [paymentStatus, status.transaction_time, transactionId]
    );

    if (paymentResult.affectedRows > 0) {
      // Get order ID dari payment
      const [payments] = await pool.execute<any>(
        `SELECT order_id FROM payments WHERE transaction_id = ?`,
        [transactionId]
      );

      if (payments.length > 0) {
        const orderId = payments[0].order_id;

        // Update order status
        await pool.execute(
          `UPDATE orders SET status = ?, updated_at = NOW() WHERE id = ?`,
          [orderStatus, orderId]
        );

        // Jika pembayaran sukses, update ticket sold count
        if (status.transaction_status === 'settlement') {
          await incrementTicketSold(orderId);
        }

        return {
          transactionId: status.transaction_id,
          transactionStatus: status.transaction_status,
          paymentStatus,
          orderStatus,
        };
      }
    }

    return {
      transactionId: status.transaction_id,
      transactionStatus: status.transaction_status,
      paymentStatus,
    };
  } catch (error) {
    console.error('Midtrans verification error:', error);
    throw new AppError('Gagal memverifikasi pembayaran', 500);
  }
};

// Get payment status
export const getPaymentStatusService = async (transactionId: string) => {
  try {
    const [payments] = await pool.execute<any>(
      `SELECT p.*, o.order_code, o.total_amount, o.status as order_status
       FROM payments p
       JOIN orders o ON p.order_id = o.id
       WHERE p.transaction_id = ?`,
      [transactionId]
    );

    if (payments.length === 0) {
      throw new AppError('Pembayaran tidak ditemukan', 404);
    }

    return payments[0];
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error('Get payment status error:', error);
    throw new AppError('Gagal mengambil status pembayaran', 500);
  }
};

// ─── Helper: Map Midtrans transaction status ke payment status ────────────────
function mapMidtransStatus(midtransStatus: string): string {
  switch (midtransStatus) {
    case 'settlement':
      return 'VERIFIED';
    case 'pending':
      return 'PENDING';
    case 'deny':
    case 'cancel':
      return 'REJECTED';
    case 'expire':
      return 'CANCELLED';
    default:
      return 'PENDING';
  }
}

// ─── Helper: Map Midtrans status ke order status ─────────────────────────────
function mapMidtransStatusToOrderStatus(midtransStatus: string): string {
  switch (midtransStatus) {
    case 'settlement':
      return 'PAID';
    case 'pending':
      return 'PENDING';
    case 'deny':
    case 'cancel':
      return 'CANCELLED';
    case 'expire':
      return 'CANCELLED';
    default:
      return 'PENDING';
  }
}

// ─── Helper: Increment ticket sold count setelah payment sukses ───────────────
async function incrementTicketSold(orderId: number) {
  const [orderItems] = await pool.execute<any>(
    `SELECT ticket_category_id, quantity FROM order_items WHERE order_id = ?`,
    [orderId]
  );

  for (const item of orderItems) {
    await pool.execute(
      `UPDATE ticket_categories SET sold = sold + ? WHERE id = ?`,
      [item.quantity, item.ticket_category_id]
    );
  }
}
