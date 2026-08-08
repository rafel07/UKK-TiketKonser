import pool from '../config/database';
import type { CountRow, SumRow, GroupByStatusRow, TicketCategoryRow, OrderRow } from '../types/db.types';

export const getDashboardSummaryService = async () => {
  // Jalankan semua query secara paralel untuk performa
  const [
    totalEventsRows,
    openEventsRows,
    totalArtistsRows,
    totalCustomersRows,
    totalOrdersRows,
    ordersByStatusRows,
    totalRevenueRows,
    topSellingCategoriesRows,
    recentOrdersRows,
    ticketQuotaSummaryRows,
    totalTicketsSoldRows
  ] = await Promise.all([
    // Total event
    pool.execute<CountRow[]>('SELECT COUNT(id) as count FROM events'),

    // Event yang masih buka
    pool.execute<CountRow[]>('SELECT COUNT(id) as count FROM events WHERE sale_status = "OPEN"'),

    // Total artis
    pool.execute<CountRow[]>('SELECT COUNT(id) as count FROM artists'),

    // Total customer (bukan admin)
    pool.execute<CountRow[]>('SELECT COUNT(id) as count FROM users WHERE role = "CUSTOMER"'),

    // Total order
    pool.execute<CountRow[]>('SELECT COUNT(id) as count FROM orders'),

    // Order per status
    pool.execute<GroupByStatusRow[]>('SELECT status, COUNT(id) as count FROM orders GROUP BY status'),

    // Total revenue dari order COMPLETED
    pool.execute<SumRow[]>('SELECT SUM(total_amount) as total FROM orders WHERE status = "COMPLETED"'),

    // Top 5 kategori tiket terlaris
    pool.execute<TicketCategoryRow[]>(
      `SELECT tc.id, tc.name, tc.sold, tc.quota, tc.price,
              e.id AS event_id, e.title AS event_title
       FROM ticket_categories tc
       JOIN events e ON tc.event_id = e.id
       ORDER BY tc.sold DESC
       LIMIT 5`
    ),

    // 5 order terbaru
    pool.execute<OrderRow[]>(
      `SELECT o.id, o.order_code, o.total_amount, o.status, o.created_at,
              u.id AS user_id, u.name AS user_name, u.email AS user_email
       FROM orders o
       JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC
       LIMIT 5`
    ),

    // Ringkasan kuota per kategori tiket
    pool.execute<TicketCategoryRow[]>(
      `SELECT tc.id, tc.name, tc.quota, tc.sold,
              e.id AS event_id, e.title AS event_title, e.sale_status AS event_sale_status
       FROM ticket_categories tc
       JOIN events e ON tc.event_id = e.id
       ORDER BY e.event_date ASC, tc.name ASC`
    ),

    // Hitung total tiket terjual
    pool.execute<SumRow[]>(
      `SELECT SUM(oi.quantity) as total
       FROM order_items oi
       JOIN orders o ON oi.order_id = o.id
       WHERE o.status IN ('PAID', 'COMPLETED')`
    )
  ]);

  const totalEvents = totalEventsRows[0][0].count;
  const openEvents = openEventsRows[0][0].count;
  const totalArtists = totalArtistsRows[0][0].count;
  const totalCustomers = totalCustomersRows[0][0].count;
  const totalOrders = totalOrdersRows[0][0].count;
  
  // Format ordersByStatus ke object yang mudah dibaca
  const orderStatusCounts = ordersByStatusRows[0].reduce(
    (acc: Record<string, number>, item) => {
      acc[item.status] = item.count;
      return acc;
    },
    {} as Record<string, number>
  );

  const totalRevenue = Number(totalRevenueRows[0][0].total || 0);
  const totalTicketsSold = Number(totalTicketsSoldRows[0][0].total || 0);

  const topSellingCategories = topSellingCategoriesRows[0].map((cat) => ({
    id: cat.id,
    name: cat.name,
    sold: cat.sold,
    quota: cat.quota,
    price: cat.price,
    event: { id: cat.event_id, title: cat.event_title },
  }));

  const recentOrders = recentOrdersRows[0].map((order) => ({
    id: order.id,
    orderCode: order.order_code,
    totalAmount: order.total_amount,
    status: order.status,
    createdAt: order.created_at,
    user: { id: order.user_id, name: order.user_name, email: order.user_email },
  }));

  const ticketQuotaSummary = ticketQuotaSummaryRows[0].map((cat) => ({
    id: cat.id,
    name: cat.name,
    quota: cat.quota,
    sold: cat.sold,
    event: { id: cat.event_id, title: cat.event_title, saleStatus: cat.event_sale_status },
  }));

  return {
    overview: {
      totalEvents,
      openEvents,
      closedEvents: totalEvents - openEvents,
      totalArtists,
      totalCustomers,
      totalOrders,
      totalTicketsSold,
      totalRevenue,
    },
    ordersByStatus: {
      pendingPayment: orderStatusCounts['PENDING'] ?? 0,
      paid: orderStatusCounts['PAID'] ?? 0,
      completed: orderStatusCounts['COMPLETED'] ?? 0,
      cancelled: orderStatusCounts['CANCELLED'] ?? 0,
    },
    topSellingCategories,
    recentOrders,
    ticketQuotaSummary,
  };
};
