import { api } from './api';

export interface ArtistRecord {
  id: number;
  name: string;
  genre: string | null;
  description: string | null;
  image: string | null;
  event_count?: number;
  created_at?: string;
}

export interface TicketCategoryRecord {
  id: number;
  event_id: number;
  name: string;
  description: string | null;
  price: number;
  quota: number;
  sold: number;
  held: number;
  available: number;
  event_title?: string;
  event_sale_status?: 'OPEN' | 'CLOSED';
  event_date?: string;
  location?: string;
  artist_name?: string;
}

export interface EventRecord {
  id: number;
  title: string;
  description: string | null;
  location: string;
  city: string | null;
  category: string | null;
  genre: string | null;
  event_date: string;
  image: string | null;
  sale_status: 'OPEN' | 'CLOSED';
  lifecycle_status: string;
  artist_id: number;
  min_price: number;
  artist: {
    id: number;
    name: string;
    image: string | null;
    genre: string | null;
  };
  ticketCategories: TicketCategoryRecord[];
  created_at?: string;
}

export interface OrderItemDetail {
  id: number;
  quantity: number;
  price: number;
  subtotal: number;
  ticketCategory: {
    id: number;
    name: string;
    event: {
      id: number;
      title: string;
      location: string;
      city: string | null;
      eventDate: string;
      image: string | null;
      artistName: string;
    };
  };
}

export interface OrderRecord {
  id: number;
  orderCode: string;
  totalAmount: number;
  paymentMethod: string;
  status: string;
  expiredAt?: string | null;
  paidAt?: string | null;
  createdAt: string;
  buyer?: {
    name: string;
    email: string;
    phone: string;
  };
  orderItems?: OrderItemDetail[];
  payment?: {
    id: number;
    paymentMethod: string;
    paymentStatus: string;
    transactionId: string | null;
    verifiedAt: string | null;
  } | null;
  tickets?: TicketRecord[];
}

export interface TicketRecord {
  id: number;
  ticket_code: string;
  qr_token: string;
  holder_name: string | null;
  status: 'VALID' | 'USED' | 'CANCELLED';
  used_at: string | null;
  created_at: string;
  order_id?: number;
  order_code?: string;
  order_status?: string;
  event_id?: number;
  event_title?: string;
  venue_name?: string;
  location?: string;
  city?: string | null;
  event_date?: string;
  poster_image?: string | null;
  artist_name?: string;
  category_id?: number;
  category_name?: string;
  price?: number;
  user_id?: number;
  user_name?: string;
  user_email?: string;
}

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: 'SUPERADMIN' | 'ADMIN' | 'USER';
  is_active: boolean;
  created_at: string;
}

export interface SystemLogRecord {
  id: number;
  user_id: number | null;
  user_name: string | null;
  user_email: string | null;
  user_role: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  description: string;
  ip_address: string | null;
  created_at: string;
}

export interface DashboardStats {
  total_customers: number;
  total_admins: number;
  total_artists: number;
  total_events: number;
  total_categories: number;
  total_tickets_issued: number;
  total_revenue: number;
  total_transactions: number;
  total_tickets_sold: number;
}

export const formatIDR = (value: number | string | undefined | null): string => {
  const numeric = typeof value === 'number' ? value : Number(value ?? 0);
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(numeric);
};

export const formatDateID = (dateValue?: string | null): string => {
  if (!dateValue) return '-';
  const d = new Date(dateValue);
  if (isNaN(d.getTime())) return String(dateValue);
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

export const formatDateTimeID = (dateValue?: string | null): string => {
  if (!dateValue) return '-';
  const d = new Date(dateValue);
  if (isNaN(d.getTime())) return String(dateValue);
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const extractErrorMessage = (err: any, fallback = 'Terjadi kesalahan'): string => {
  const details = err?.response?.data?.errors;
  if (Array.isArray(details) && details.length > 0) {
    return details.map((d: any) => d.message || d).join(', ');
  }
  return err?.response?.data?.message || err?.message || fallback;
};

export const concertApi = {
  async getArtists(): Promise<ArtistRecord[]> {
    const res = await api.get('/api/artists');
    return res.data?.data || [];
  },

  async createArtist(payload: { name: string; genre?: string; description?: string; image?: string }): Promise<ArtistRecord> {
    const res = await api.post('/api/artists', payload);
    return res.data.data;
  },

  async updateArtist(id: number, payload: { name?: string; genre?: string; description?: string; image?: string }): Promise<ArtistRecord> {
    const res = await api.put(`/api/artists/${id}`, payload);
    return res.data.data;
  },

  async deleteArtist(id: number): Promise<void> {
    await api.delete(`/api/artists/${id}`);
  },

  async getEvents(params?: { search?: string; city?: string; category?: string; artistId?: number; saleStatus?: string }): Promise<EventRecord[]> {
    const res = await api.get('/api/events', { params });
    return res.data?.data || [];
  },

  async getEventById(id: number | string): Promise<EventRecord> {
    const res = await api.get(`/api/events/${id}`);
    return res.data.data;
  },

  async createEvent(payload: {
    title: string;
    description?: string;
    location: string;
    city?: string;
    category?: string;
    genre?: string;
    eventDate: string;
    image?: string;
    artistId: number;
    saleStatus?: 'OPEN' | 'CLOSED';
  }): Promise<EventRecord> {
    const res = await api.post('/api/events', payload);
    return res.data.data;
  },

  async updateEvent(id: number, payload: Partial<{
    title: string;
    description: string;
    location: string;
    city: string;
    category: string;
    genre: string;
    eventDate: string;
    image: string;
    artistId: number;
    saleStatus: 'OPEN' | 'CLOSED';
  }>): Promise<EventRecord> {
    const res = await api.put(`/api/events/${id}`, payload);
    return res.data.data;
  },

  async deleteEvent(id: number): Promise<void> {
    await api.delete(`/api/events/${id}`);
  },

  async toggleEventSale(id: number): Promise<EventRecord> {
    const res = await api.patch(`/api/events/${id}/close-sale`);
    return res.data.data;
  },

  async getCategories(eventId?: number): Promise<TicketCategoryRecord[]> {
    const res = await api.get('/api/categories', { params: eventId ? { eventId } : undefined });
    return res.data?.data || [];
  },

  async createCategory(payload: {
    eventId: number;
    name: string;
    description?: string;
    price: number;
    quota: number;
  }): Promise<TicketCategoryRecord> {
    const res = await api.post('/api/categories', payload);
    return res.data.data;
  },

  async updateCategory(id: number, payload: Partial<{
    eventId: number;
    name: string;
    description: string;
    price: number;
    quota: number;
  }>): Promise<TicketCategoryRecord> {
    const res = await api.put(`/api/categories/${id}`, payload);
    return res.data.data;
  },

  async deleteCategory(id: number): Promise<void> {
    await api.delete(`/api/categories/${id}`);
  },

  async createOrder(payload: {
    items: Array<{ ticketCategoryId: number; quantity: number }>;
    buyerName?: string;
    buyerEmail?: string;
    buyerPhone?: string;
    paymentMethod?: string;
  }): Promise<OrderRecord> {
    const res = await api.post('/api/orders', payload);
    return res.data.data;
  },

  async payOrder(orderIdOrCode: string | number, paymentMethod?: string): Promise<OrderRecord> {
    const res = await api.post(`/api/orders/${orderIdOrCode}/pay`, { paymentMethod });
    return res.data.data;
  },

  async cancelOrder(orderIdOrCode: string | number): Promise<OrderRecord> {
    const res = await api.post(`/api/orders/${orderIdOrCode}/cancel`);
    return res.data.data;
  },

  async getMyOrders(): Promise<any[]> {
    const res = await api.get('/api/orders/my');
    return res.data?.data || [];
  },

  async getOrderById(orderIdOrCode: string | number): Promise<OrderRecord> {
    const res = await api.get(`/api/orders/${orderIdOrCode}`);
    return res.data.data;
  },

  async getMyTickets(): Promise<TicketRecord[]> {
    const res = await api.get('/api/tickets/my');
    return res.data?.data || [];
  },

  async getTicketById(idOrCode: string | number): Promise<TicketRecord> {
    const res = await api.get(`/api/tickets/${idOrCode}`);
    return res.data.data;
  },

  async updateMyProfile(payload: { name?: string; phone?: string }) {
    const res = await api.put('/api/auth/me', payload);
    return res.data.data;
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const res = await api.get('/api/admin/dashboard/stats');
    return res.data.data;
  },

  async getAdminOrders(): Promise<any[]> {
    const res = await api.get('/api/admin/orders');
    return res.data?.data || [];
  },

  async updateAdminOrderStatus(orderId: number, status: 'PAID' | 'CANCELLED') {
    const res = await api.patch(`/api/admin/orders/${orderId}/status`, { status });
    return res.data.data;
  },

  async getAdminTickets(params?: { eventId?: number; status?: string }): Promise<TicketRecord[]> {
    const res = await api.get('/api/admin/tickets', { params });
    return res.data?.data || [];
  },

  async createAdminTicket(payload: { userId: number; ticketCategoryId: number; holderName?: string; quantity?: number }) {
    const res = await api.post('/api/admin/tickets', payload);
    return res.data.data;
  },

  async updateAdminTicket(ticketId: number, payload: { holderName?: string; status?: 'VALID' | 'USED' | 'CANCELLED' }) {
    const res = await api.put(`/api/admin/tickets/${ticketId}`, payload);
    return res.data.data;
  },

  async deleteAdminTicket(ticketId: number): Promise<void> {
    await api.delete(`/api/admin/tickets/${ticketId}`);
  },

  async getSelectableBuyers(): Promise<Array<{ id: number; name: string; email: string; role: string }>> {
    const res = await api.get('/api/admin/buyers');
    return res.data?.data || [];
  },

  async getSystemLogs(params?: { action?: string; entityType?: string; search?: string; page?: number; limit?: number }) {
    const res = await api.get('/api/admin/logs', { params });
    return res.data.data;
  },

  async getUsers(params?: { role?: string; page?: number; limit?: number }): Promise<{ data: UserRecord[]; pagination: any }> {
    const res = await api.get('/api/admin/users', { params });
    return res.data.data;
  },

  async createUser(payload: { name: string; email: string; password: string; phone?: string; role: 'SUPERADMIN' | 'ADMIN' | 'USER' }): Promise<UserRecord> {
    const res = await api.post('/api/admin/users', payload);
    return res.data.data;
  },

  async updateUser(id: number, payload: Partial<{ name: string; email: string; phone: string; role: 'SUPERADMIN' | 'ADMIN' | 'USER'; is_active: boolean; password: string }>): Promise<UserRecord> {
    const res = await api.put(`/api/admin/users/${id}`, payload);
    return res.data.data;
  },

  async suspendUser(id: number): Promise<void> {
    await api.patch(`/api/admin/users/${id}/suspend`);
  },

  async activateUser(id: number): Promise<void> {
    await api.patch(`/api/admin/users/${id}/activate`);
  },

  async deleteUser(id: number): Promise<void> {
    await api.delete(`/api/admin/users/${id}`);
  },
};
