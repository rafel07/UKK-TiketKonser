import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const TOKEN_KEY = 'tixy_token';
export const USER_KEY = 'tixy_user';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: 'USER' | 'ADMIN' | 'SUPERADMIN';
  is_active?: boolean;
  created_at?: string;
}

export interface ArtistRecord {
  id: number;
  name: string;
  genre: string | null;
  description: string | null;
  image: string | null;
  event_count?: number;
  created_at?: string;
  updated_at?: string;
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
  sale_status: 'OPEN' | 'CLOSED' | string;
  lifecycle_status?: 'draft' | 'published' | 'sold_out' | 'cancelled' | 'finished' | string;
  artist_id: number | null;
  min_price?: number;
  created_at?: string;
  updated_at?: string;
  artist?: {
    id: number;
    name: string;
    genre: string | null;
    image: string | null;
  } | null;
  ticketCategories?: TicketCategoryRecord[];
}

export interface TrendingConcertRecord {
  id: number;
  rank: number;
  title: string;
  location: string;
  event_date: string;
  banner_url: string | null;
  min_price: number;
  total_quota: number;
  remaining_quota: number;
  sold_recent: number;
  is_almost_sold_out: boolean;
  trending_score: number;
}

export interface OrderItemRecord {
  id?: number;
  ticket_category_id?: number;
  category_name?: string;
  event_id?: number;
  event_title?: string;
  location?: string;
  event_date?: string;
  event_image?: string | null;
  quantity: number;
  price?: number;
  unit_price?: number;
  subtotal: number;
  ticketCategory?: {
    id: number;
    name: string;
    event: {
      id: number;
      title: string;
      location: string;
      city?: string | null;
      eventDate: string;
      image?: string | null;
      artistName?: string | null;
    };
  };
}

export interface TicketRecord {
  id: number;
  ticket_code: string;
  qr_token: string;
  holder_name: string | null;
  status: 'VALID' | 'USED' | 'CANCELLED' | string;
  used_at?: string | null;
  created_at?: string;
  order_id?: number;
  order_code: string;
  order_status?: string;
  event_id: number;
  event_title: string;
  venue_name: string;
  city: string | null;
  event_date: string;
  poster_image: string | null;
  artist_name: string | null;
  category_id?: number;
  category_name: string;
  price: number;
  user_name?: string;
  user_email?: string;
}

export interface OrderRecord {
  id: number;
  orderCode: string;
  userId?: number;
  buyer?: {
    name: string;
    email: string;
    phone: string;
  };
  totalAmount: number;
  paymentMethod: string;
  status: 'PENDING' | 'PAID' | 'COMPLETED' | 'EXPIRED' | 'FAILED' | 'REFUNDED' | 'CANCELLED' | string;
  paymentStatus?: string;
  createdAt?: string;
  expiredAt?: string | null;
  paidAt?: string | null;
  items?: OrderItemRecord[];
  orderItems?: OrderItemRecord[];
  payment?: {
    id: number;
    paymentMethod: string;
    paymentStatus: string;
    paymentProof?: string | null;
    transactionId?: string | null;
    verifiedAt?: string | null;
  } | null;
  tickets?: TicketRecord[];
}

export class ApiError extends Error {
  status?: number;
  isNetworkError: boolean;

  constructor(message: string, options?: { status?: number; isNetworkError?: boolean }) {
    super(message);
    this.name = 'ApiError';
    this.status = options?.status;
    this.isNetworkError = Boolean(options?.isNetworkError);
  }
}

export function getApiBaseUrl(): string {
  const procEnv = (
    globalThis as unknown as { process?: { env?: Record<string, string | undefined> } }
  ).process?.env;
  const envUrl = procEnv?.EXPO_PUBLIC_API_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }

  const configured = (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined)?.trim();
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as unknown as { expoGoConfig?: { debuggerHost?: string } }).expoGoConfig?.debuggerHost ||
    (Constants as unknown as { manifest2?: { extra?: { expoGo?: { debuggerHost?: string } } } }).manifest2?.extra
      ?.expoGo?.debuggerHost;

  if (hostUri && Platform.OS !== 'web') {
    const host = hostUri.split(':')[0];
    const isTunnelOrLocal =
      !host ||
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.includes('.exp.direct') ||
      host.includes('.ngrok');
    if (!isTunnelOrLocal) {
      return `http://${host}:3000`;
    }
  }

  if (configured && !configured.includes('localhost') && !configured.includes('127.0.0.1')) {
    return configured.replace(/\/+$/, '');
  }

  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.hostname) {
    return `http://${window.location.hostname}:3000`;
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000';
  }

  return 'http://localhost:3000';
}

export function resolveMediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('data:') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const base = getApiBaseUrl();
  if (/^http:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?/i.test(trimmed)) {
    return trimmed.replace(/^http:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?/i, base);
  }
  if (trimmed.startsWith('http://')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${base}${trimmed}`;
  }
  return `${base}/${trimmed.replace(/^\/+/, '')}`;
}

export function getEventAvailability(event: EventRecord): {
  totalAvailable: number;
  isClosed: boolean;
  isSoldOut: boolean;
  isAvailable: boolean;
} {
  const categories = Array.isArray(event.ticketCategories) ? event.ticketCategories : [];
  const totalAvailable = categories.reduce((sum, c) => sum + Math.max(0, Number(c.available || 0)), 0);
  const sale = String(event.sale_status || 'OPEN').toUpperCase();
  const lifecycle = String(event.lifecycle_status || 'published').toLowerCase();

  const isClosed = sale === 'CLOSED' || ['cancelled', 'draft', 'finished'].includes(lifecycle);
  const isSoldOut =
    lifecycle === 'sold_out' ||
    sale === 'SOLD_OUT' ||
    (categories.length > 0 && totalAvailable <= 0);

  return {
    totalAvailable,
    isClosed,
    isSoldOut,
    isAvailable: !isClosed && !isSoldOut && (categories.length === 0 || totalAvailable > 0),
  };
}

export async function getAuthToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function getStoredUser(): Promise<UserProfile | null> {
  try {
    const raw = await AsyncStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export async function saveAuthSession(token: string, user: UserProfile): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, token);
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function clearAuthSession(): Promise<void> {
  await AsyncStorage.removeItem(TOKEN_KEY);
  await AsyncStorage.removeItem(USER_KEY);
}

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  errors?: Array<{ field?: string; message?: string } | string>;
  data?: T;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getAuthToken();
  const base = getApiBaseUrl();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);

  let response: Response;
  try {
    response = await fetch(`${base}${path}`, {
      ...options,
      headers,
      signal: options.signal ?? controller.signal,
    });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    throw new ApiError(
      isAbort
        ? `Koneksi ke server (${base}) habis waktu. Pastikan backend aktif di port 3000.`
        : `Tidak dapat terhubung ke server (${base}). Pastikan backend aktif di port 3000 dan perangkat berada di jaringan yang sama.`,
      { isNetworkError: true }
    );
  } finally {
    clearTimeout(timeoutId);
  }

  const rawText = await response.text();
  let json: ApiEnvelope<T> = { success: false };
  try {
    json = rawText ? (JSON.parse(rawText) as ApiEnvelope<T>) : { success: false };
  } catch {
    throw new ApiError(`Respon server tidak valid (${response.status})`, { status: response.status });
  }

  if (!response.ok || !json.success) {
    const detailMsg = Array.isArray(json.errors) && json.errors.length > 0
      ? json.errors
          .map((e) => (typeof e === 'string' ? e : e?.message || ''))
          .filter(Boolean)
          .join(', ')
      : '';
    const msg = detailMsg || json.message || `Permintaan gagal (${response.status})`;
    if (response.status === 401 && token) {
      await clearAuthSession();
    }
    throw new ApiError(msg, { status: response.status });
  }

  return json.data as T;
}

export async function checkBackendHealth(): Promise<{ ok: boolean; baseUrl: string }> {
  const base = getApiBaseUrl();
  try {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${base}/health`, { signal: controller.signal });
    clearTimeout(tid);
    return { ok: res.ok, baseUrl: base };
  } catch {
    return { ok: false, baseUrl: base };
  }
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<{ token?: string; user?: UserProfile } & Partial<UserProfile>> {
  return request<{ token?: string; user?: UserProfile } & Partial<UserProfile>>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<{ token: string; user: UserProfile }> {
  const data = await request<{ token: string; user: UserProfile }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  await saveAuthSession(data.token, data.user);
  return data;
}

export async function logoutUser(): Promise<void> {
  try {
    await request('/api/auth/logout', { method: 'POST' });
  } catch {
    // Ignore logout API failures if token is already expired or server unreachable
  } finally {
    await clearAuthSession();
  }
}

export async function getMe(): Promise<UserProfile> {
  const user = await request<UserProfile>('/api/auth/me');
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export async function updateMe(payload: { name?: string; phone?: string }): Promise<UserProfile> {
  const user = await request<UserProfile>('/api/auth/me', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export async function getArtists(): Promise<ArtistRecord[]> {
  const rows = await request<ArtistRecord[]>('/api/artists');
  return Array.isArray(rows) ? rows : [];
}

export async function getEvents(params?: {
  search?: string;
  city?: string;
  category?: string;
  genre?: string;
  artistId?: number;
  saleStatus?: string;
  sort?: string;
}): Promise<EventRecord[]> {
  const qs = new URLSearchParams();
  if (params?.search) qs.set('search', params.search);
  if (params?.city) qs.set('city', params.city);
  if (params?.category) qs.set('category', params.category);
  if (params?.genre) qs.set('genre', params.genre);
  if (params?.artistId) qs.set('artistId', String(params.artistId));
  if (params?.saleStatus) qs.set('saleStatus', params.saleStatus);
  if (params?.sort) qs.set('sort', params.sort);
  const query = qs.toString();
  const rows = await request<EventRecord[]>(`/api/events${query ? `?${query}` : ''}`);
  return Array.isArray(rows) ? rows : [];
}

export async function getTrendingConcerts(limit = 6): Promise<TrendingConcertRecord[]> {
  const rows = await request<TrendingConcertRecord[]>(`/api/concerts/trending?limit=${limit}`);
  return Array.isArray(rows) ? rows : [];
}

export async function getEventById(id: number): Promise<EventRecord> {
  return request<EventRecord>(`/api/events/${id}`);
}

export async function getEventLiveCategories(eventId: number): Promise<TicketCategoryRecord[]> {
  const rows = await request<TicketCategoryRecord[]>(`/api/tickets/events/${eventId}/live`);
  return Array.isArray(rows) ? rows : [];
}

export async function createOrder(payload: {
  items: { ticketCategoryId: number; quantity: number }[];
  buyerName?: string;
  buyerEmail?: string;
  buyerPhone?: string;
  paymentMethod?: string;
}): Promise<OrderRecord> {
  return request<OrderRecord>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function payOrder(orderIdOrCode: number | string, paymentMethod?: string): Promise<OrderRecord> {
  return request<OrderRecord>(`/api/orders/${orderIdOrCode}/pay`, {
    method: 'POST',
    body: JSON.stringify({ paymentMethod }),
  });
}

export async function cancelOrder(orderIdOrCode: number | string): Promise<OrderRecord> {
  return request<OrderRecord>(`/api/orders/${orderIdOrCode}/cancel`, {
    method: 'POST',
  });
}

export async function getMyOrders(): Promise<OrderRecord[]> {
  const rows = await request<OrderRecord[]>('/api/orders/my');
  return Array.isArray(rows) ? rows : [];
}

export async function getOrderById(orderIdOrCode: number | string): Promise<OrderRecord> {
  return request<OrderRecord>(`/api/orders/${orderIdOrCode}`);
}

export async function getMyTickets(): Promise<TicketRecord[]> {
  const rows = await request<TicketRecord[]>('/api/tickets/my');
  return Array.isArray(rows) ? rows : [];
}

export async function getTicketById(idOrCode: number | string): Promise<TicketRecord> {
  return request<TicketRecord>(`/api/tickets/${idOrCode}`);
}

export function formatRupiah(amount: number | string | undefined | null): string {
  const num = Number(amount || 0);
  return `Rp ${num.toLocaleString('id-ID')}`;
}

export function formatEventDate(iso?: string | null): string {
  if (!iso) return 'Jadwal belum tersedia';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  return date.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatEventTime(iso?: string | null): string {
  if (!iso) return '-';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return `${date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`;
}
