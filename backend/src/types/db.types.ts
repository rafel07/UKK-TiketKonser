// TypeScript row interfaces untuk mysql2 query results
import { RowDataPacket } from 'mysql2';

export interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  password: string;
  role: 'ADMIN' | 'CUSTOMER' | 'STAFF' | 'USER' | 'PETUGAS';
  created_at: Date;
  updated_at: Date;
}

export interface ArtistRow extends RowDataPacket {
  id: number;
  name: string;
  description: string | null;
  image: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface EventRow extends RowDataPacket {
  id: number;
  title: string;
  description: string | null;
  location: string;
  event_date: Date;
  image: string | null;
  sale_status: 'OPEN' | 'CLOSED';
  lifecycle_status?: 'draft' | 'published' | 'sold_out' | 'cancelled' | 'finished';
  artist_id: number;
  organizer_id?: number | null;
  venue_id?: number | null;
  external_id?: string | null;
  source?: string | null;
  source_url?: string | null;
  category?: string | null;
  genre?: string | null;
  created_at: Date;
  updated_at: Date;
  // joined fields
  artist_name?: string;
  artist_image?: string | null;
}

export interface TicketCategoryRow extends RowDataPacket {
  id: number;
  event_id: number;
  name: string;
  price: string; // MySQL DECIMAL returns as string
  quota: number;
  sold: number;
  held: number;
  description?: string | null;
  sale_start?: Date | null;
  sale_end?: Date | null;
  created_at: Date;
  updated_at: Date;
  // joined fields
  event_title?: string;
  event_sale_status?: 'OPEN' | 'CLOSED';
}

export interface OrderRow extends RowDataPacket {
  id: number;
  order_code: string;
  user_id: number;
  total_amount: string;
  status: 'PENDING' | 'PAID' | 'EXPIRED' | 'FAILED' | 'REFUNDED' | 'CANCELLED' | 'COMPLETED' | 'NEEDS_REFUND_REVIEW';
  expired_at?: Date | null;
  paid_at?: Date | null;
  refunded_at?: Date | null;
  refund_reason?: string | null;
  created_at: Date;
  updated_at: Date;
  // joined fields
  user_name?: string;
  user_email?: string;
  payment_id?: number;
  payment_method?: string | null;
  payment_status?: 'PENDING' | 'VERIFIED' | 'REJECTED';
  payment_proof?: string | null;
  verified_at?: Date | null;
  payment_created_at?: Date;
}

export interface OrderItemRow extends RowDataPacket {
  id: number;
  order_id: number;
  ticket_category_id: number;
  quantity: number;
  price: string;
  subtotal: string;
  // joined fields
  category_name?: string;
  event_id?: number;
  event_title?: string;
  event_location?: string;
  event_date?: Date;
}

export interface PaymentRow extends RowDataPacket {
  id: number;
  order_id: number;
  payment_method: string | null;
  payment_status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  payment_proof: string | null;
  provider?: string | null;
  provider_transaction_id?: string | null;
  provider_response?: unknown;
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
