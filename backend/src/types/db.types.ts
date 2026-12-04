import { RowDataPacket } from 'mysql2';

export interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  password: string;
  phone: string | null;
  role: 'SUPERADMIN' | 'ADMIN' | 'USER' | 'CUSTOMER';
  is_active: boolean | number;
  is_verified: boolean | number;
  created_at: Date;
  updated_at: Date;
}

export interface ArtistRow extends RowDataPacket {
  id: number;
  name: string;
  genre: string | null;
  description: string | null;
  image: string | null;
  created_at: Date;
  updated_at: Date;
  event_count?: number;
}

export interface EventRow extends RowDataPacket {
  id: number;
  artist_id: number;
  title: string;
  description: string | null;
  location: string;
  city: string | null;
  category: string | null;
  genre: string | null;
  event_date: Date;
  image: string | null;
  sale_status: 'OPEN' | 'CLOSED';
  lifecycle_status: 'draft' | 'published' | 'sold_out' | 'cancelled' | 'finished';
  approval_status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: Date;
  updated_at: Date;
  artist_name?: string;
  artist_image?: string | null;
  artist_genre?: string | null;
}

export interface TicketCategoryRow extends RowDataPacket {
  id: number;
  event_id: number;
  name: string;
  description: string | null;
  price: string;
  quota: number;
  sold: number;
  held: number;
  sale_start: Date | null;
  sale_end: Date | null;
  created_at: Date;
  updated_at: Date;
  event_title?: string;
  event_sale_status?: 'OPEN' | 'CLOSED';
}

export interface OrderRow extends RowDataPacket {
  id: number;
  order_code: string;
  user_id: number;
  buyer_name: string | null;
  buyer_email: string | null;
  buyer_phone: string | null;
  total_amount: string;
  payment_method: string | null;
  status: 'PENDING' | 'PAID' | 'EXPIRED' | 'FAILED' | 'REFUNDED' | 'CANCELLED' | 'COMPLETED';
  expired_at: Date | null;
  paid_at: Date | null;
  created_at: Date;
  updated_at: Date;
  user_name?: string;
  user_email?: string;
  payment_id?: number;
  payment_status?: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'CANCELLED';
  payment_proof?: string | null;
  verified_at?: Date | null;
}

export interface OrderItemRow extends RowDataPacket {
  id: number;
  order_id: number;
  ticket_category_id: number;
  quantity: number;
  price: string;
  subtotal: string;
  category_name?: string;
  event_id?: number;
  event_title?: string;
  event_location?: string;
  event_date?: Date;
}

export interface PaymentRow extends RowDataPacket {
  id: number;
  order_id: number;
  payment_method: string;
  payment_gateway: string;
  payment_status: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'CANCELLED';
  payment_proof: string | null;
  transaction_id: string | null;
  verified_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface CountRow extends RowDataPacket {
  count: number;
}

export interface SumRow extends RowDataPacket {
  total: string | null;
}

export interface GroupByStatusRow extends RowDataPacket {
  status: string;
  count: number;
}
