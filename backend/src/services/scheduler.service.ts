import pool from '../config/database';
import type { OrderItemRow, OrderRow } from '../types/db.types';

/**
 * Expire pending orders that have passed their 15-minute hold window (expired_at < NOW())
 * and release held stock (kuota_ditahan) atomically inside a transaction.
 */
export const expireStaleOrders = async (): Promise<number> => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Lock expired PENDING orders
    const [expiredOrders] = await conn.execute<OrderRow[]>(
      `SELECT id FROM orders
       WHERE status = 'PENDING' AND expired_at IS NOT NULL AND expired_at < NOW()
       FOR UPDATE`
    );

    if (expiredOrders.length === 0) {
      await conn.commit();
      return 0;
    }

    for (const order of expiredOrders) {
      // Mark order as EXPIRED
      await conn.execute(
        `UPDATE orders SET status = 'EXPIRED', updated_at = NOW() WHERE id = ? AND status = 'PENDING'`,
        [order.id]
      );

      // Update associated payment record if still PENDING
      await conn.execute(
        `UPDATE payments SET payment_status = 'CANCELLED', updated_at = NOW()
         WHERE order_id = ? AND payment_status = 'PENDING'`,
        [order.id]
      );

      // Release held stock back to available pool
      const [items] = await conn.execute<OrderItemRow[]>(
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
    }

    await conn.commit();
    console.log(`⏰ Scheduler: ${expiredOrders.length} expired order(s) released.`);
    return expiredOrders.length;
  } catch (error) {
    await conn.rollback();
    console.error('❌ Scheduler expireStaleOrders error:', error);
    return 0;
  } finally {
    conn.release();
  }
};

let schedulerInterval: NodeJS.Timeout | null = null;

/**
 * Start 1-minute interval scheduler for expiring unpaid checkout holds.
 */
export const startOrderExpiryScheduler = (): void => {
  if (schedulerInterval) return;

  // Run once shortly after startup, then every 60 seconds
  void expireStaleOrders();
  schedulerInterval = setInterval(() => {
    void expireStaleOrders();
  }, 60 * 1000);
  schedulerInterval.unref();

  console.log('⏱️  Order expiry scheduler started (runs every 60s)');
};

export const stopOrderExpiryScheduler = (): void => {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
  }
};
