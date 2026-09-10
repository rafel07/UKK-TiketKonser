import pool from '../config/database';
import { AppError } from '../middlewares/error.middleware';

export type EventStatus = 
  | 'DRAFT'
  | 'PUBLISHED'
  | 'SELLING'
  | 'SOLD_OUT'
  | 'ONGOING'
  | 'ENDED'
  | 'CANCELLED';

export type TicketStatus =
  | 'UNPAID'
  | 'PAID'
  | 'ACTIVE'
  | 'CHECKED_IN'
  | 'EXPIRED'
  | 'CANCELLED'
  | 'REFUNDED';

export type OrderStatus = 'PENDING' | 'PAID' | 'EXPIRED' | 'CANCELLED' | 'REFUNDED';

// ────────────────────────────────────────────────────────────────
// EVENT STATUS MANAGEMENT
// ────────────────────────────────────────────────────────────────

export const updateEventStatusService = async (
  eventId: number,
  newStatus: EventStatus
) => {
  // Validate state transition
  const validTransitions: Record<EventStatus, EventStatus[]> = {
    DRAFT: ['PUBLISHED', 'CANCELLED'],
    PUBLISHED: ['SELLING', 'CANCELLED'],
    SELLING: ['SOLD_OUT', 'ONGOING', 'CANCELLED'],
    SOLD_OUT: ['ONGOING', 'CANCELLED'],
    ONGOING: ['ENDED'],
    ENDED: [],
    CANCELLED: [],
  };

  const [events] = await pool.execute<any>(
    'SELECT status FROM events WHERE id = ?',
    [eventId]
  );

  if (events.length === 0) {
    throw new AppError('Event tidak ditemukan', 404);
  }

  const currentStatus = events[0].status as EventStatus;
  const allowedTransitions = validTransitions[currentStatus] || [];

  if (!allowedTransitions.includes(newStatus)) {
    throw new AppError(
      `Tidak dapat mengubah status dari ${currentStatus} ke ${newStatus}`,
      400
    );
  }

  const publishedAt = newStatus === 'PUBLISHED' ? new Date() : null;

  await pool.execute(
    `UPDATE events 
     SET status = ?, ${publishedAt ? 'published_at = NOW(),' : ''} updated_at = NOW()
     WHERE id = ?`,
    [newStatus, eventId]
  );

  return { success: true, new_status: newStatus };
};

// ────────────────────────────────────────────────────────────────
// TICKET STATUS MANAGEMENT
// ────────────────────────────────────────────────────────────────

export const updateTicketStatusService = async (
  ticketId: number,
  newStatus: TicketStatus
) => {
  const [tickets] = await pool.execute<any>(
    'SELECT status FROM tickets WHERE id = ?',
    [ticketId]
  );

  if (tickets.length === 0) {
    throw new AppError('Tiket tidak ditemukan', 404);
  }

  await pool.execute(
    `UPDATE tickets 
     SET status = ?, updated_at = NOW()
     WHERE id = ?`,
    [newStatus, ticketId]
  );

  return { success: true, new_status: newStatus };
};

// Update ticket to CHECKED_IN
export const checkInTicketService = async (
  ticketId: number,
  staffId: number,
  gateId?: number
) => {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // Get ticket
    const [tickets] = await conn.execute<any>(
      `SELECT id, status, event_id FROM tickets WHERE id = ?`,
      [ticketId]
    );

    if (tickets.length === 0) {
      throw new AppError('Tiket tidak ditemukan', 404);
    }

    const ticket = tickets[0];

    // Validate ticket status
    if (ticket.status !== 'ACTIVE') {
      throw new AppError(
        `Tiket tidak dapat di-check-in. Status: ${ticket.status}`,
        400
      );
    }

    // Update ticket
    await conn.execute(
      `UPDATE tickets 
       SET status = 'CHECKED_IN', is_checked_in = TRUE, checked_in_at = NOW(),
           checked_in_by = ?, updated_at = NOW()
       WHERE id = ?`,
      [staffId, ticketId]
    );

    // Log check-in
    await conn.execute(
      `INSERT INTO checkins (ticket_id, event_id, staff_id, gate_id, result, checked_in_at)
       VALUES (?, ?, ?, ?, 'SUCCESS', NOW())`,
      [ticketId, ticket.event_id, staffId, gateId || null]
    );

    await conn.commit();

    return { success: true, status: 'CHECKED_IN' };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

// ────────────────────────────────────────────────────────────────
// ORDER STATUS MANAGEMENT
// ────────────────────────────────────────────────────────────────

export const updateOrderStatusService = async (
  orderId: number,
  newStatus: OrderStatus
) => {
  await pool.execute(
    `UPDATE orders 
     SET status = ?, updated_at = NOW()
     WHERE id = ?`,
    [newStatus, orderId]
  );

  return { success: true, new_status: newStatus };
};

export const markOrderPaidService = async (orderId: number) => {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // Update order status
    await conn.execute(
      `UPDATE orders SET status = 'PAID', updated_at = NOW() WHERE id = ?`,
      [orderId]
    );

    // Update all tickets in order to PAID then ACTIVE
    await conn.execute(
      `UPDATE tickets 
       SET status = 'ACTIVE', updated_at = NOW()
       WHERE order_id = ?`,
      [orderId]
    );

    await conn.commit();

    return { success: true };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

// ────────────────────────────────────────────────────────────────
// AUTO STATUS TRANSITIONS
// ────────────────────────────────────────────────────────────────

// Update event status based on time and inventory
export const updateEventStatusBasedOnTimeService = async (eventId: number) => {
  const [events] = await pool.execute<any>(
    `SELECT status, event_date, event_end_time FROM events WHERE id = ?`,
    [eventId]
  );

  if (events.length === 0) {
    throw new AppError('Event tidak ditemukan', 404);
  }

  const event = events[0];
  const now = new Date();
  const eventDate = new Date(event.event_date);
  const endTime = new Date(event.event_end_time);

  let newStatus = event.status;

  // Determine new status based on time
  if (now >= endTime) {
    newStatus = 'ENDED';
  } else if (now >= eventDate) {
    newStatus = 'ONGOING';
  } else if (event.status === 'PUBLISHED') {
    newStatus = 'SELLING';
  }

  // Check if sold out
  if (newStatus === 'SELLING') {
    const [inventory] = await pool.execute<any>(
      `SELECT COUNT(*) as available
       FROM ticket_types
       WHERE event_id = ? AND sold < total_quota`,
      [eventId]
    );

    if (inventory[0].available === 0) {
      newStatus = 'SOLD_OUT';
    }
  }

  // Update if status changed
  if (newStatus !== event.status) {
    await updateEventStatusService(eventId, newStatus);
  }

  return { old_status: event.status, new_status: newStatus };
};

// ────────────────────────────────────────────────────────────────
// EXPIRY MANAGEMENT
// ────────────────────────────────────────────────────────────────

export const expireOrdersService = async () => {
  // Find orders that have expired
  const [orders] = await pool.execute<any>(
    `SELECT id FROM orders 
     WHERE status = 'PENDING' AND expired_at < NOW()`
  );

  if (orders.length === 0) {
    return { expired_count: 0 };
  }

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    for (const order of orders) {
      // Mark order as expired
      await conn.execute(
        'UPDATE orders SET status = ? WHERE id = ?',
        ['EXPIRED', order.id]
      );

      // Release all seats held by this order
      await conn.execute(
        `UPDATE venue_seats 
         SET status = 'AVAILABLE', held_until = NULL, held_by_order_id = NULL
         WHERE held_by_order_id = ?`,
        [order.id]
      );

      // Cancel all tickets
      await conn.execute(
        'UPDATE tickets SET status = ? WHERE order_id = ?',
        ['CANCELLED', order.id]
      );
    }

    await conn.commit();

    return { expired_count: orders.length };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

// Expire old held seats
export const expireHeldSeatsService = async () => {
  const result = await pool.execute(
    `UPDATE venue_seats 
     SET status = 'AVAILABLE', held_until = NULL, held_by_order_id = NULL, updated_at = NOW()
     WHERE status = 'HELD' AND held_until < NOW()`
  );

  return result;
};
