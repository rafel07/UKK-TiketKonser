// Concertix Order, E-Ticket & Midtrans Payment Store
import type { EventItem } from './eventData';

export interface TicketOrderItem {
  categoryId: number;
  categoryName: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface BuyerInfo {
  fullName: string;
  email: string;
  phoneNumber: string;
  identityNumber: string; // KTP / Paspor
}

export interface OrderRecord {
  id: string; // e.g. ORD-2026-94812
  orderCode: string;
  userId?: string | number;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  venueName: string;
  posterImage: string;
  buyer: BuyerInfo;
  items: TicketOrderItem[];
  subtotal: number;
  serviceFee: number;
  discount: number;
  voucherCode?: string;
  totalAmount: number;
  paymentMethod: string;
  paymentGateway: 'MIDTRANS' | 'MANUAL';
  paymentStatus: 'PENDING' | 'PAID' | 'VERIFIED' | 'EXPIRED' | 'CANCELLED';
  orderStatus: 'PENDING' | 'PAID' | 'COMPLETED' | 'CANCELLED';
  snapToken?: string;
  snapRedirectUrl?: string;
  transactionId?: string;
  createdAt: string;
  expiresAt: string;
  paidAt?: string;
}

export interface ETicket {
  id: string; // e.g. TIX-2026-X7712
  ticketCode: string;
  userId?: string | number;
  orderId: string;
  orderCode: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  venueName: string;
  posterImage: string;
  categoryName: string;
  price: number;
  holderName: string;
  holderEmail: string;
  holderIdNumber: string;
  seatOrZone: string;
  gateEntrance: string;
  qrToken: string;
  status: 'VALID' | 'USED' | 'CANCELLED';
  createdAt: string;
  usedAt?: string;
}

const STORAGE_ORDERS_KEY = 'concertix_orders_v3';
const STORAGE_TICKETS_KEY = 'concertix_etickets_v3';

interface StoredAuthUser {
  id?: string | number;
  email?: string;
  role?: string;
}

function getCurrentAuthUser(): StoredAuthUser | null {
  try {
    const raw = localStorage.getItem('tixy_user');
    if (!raw) return null;
    return JSON.parse(raw) as StoredAuthUser;
  } catch {
    return null;
  }
}

function readAllOrders(): OrderRecord[] {
  try {
    const data = localStorage.getItem(STORAGE_ORDERS_KEY);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.warn('Failed reading orders from storage', e);
  }
  return [];
}

function readAllETickets(): ETicket[] {
  try {
    const data = localStorage.getItem(STORAGE_TICKETS_KEY);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.warn('Failed reading etickets from storage', e);
  }
  return [];
}

export const TicketStore = {
  // Get orders for current user (or all for ADMIN/PETUGAS)
  getOrders(): OrderRecord[] {
    const currentUser = getCurrentAuthUser();
    if (!currentUser) return [];

    const allOrders = readAllOrders();
    if (currentUser.role === 'ADMIN' || currentUser.role === 'PETUGAS') {
      return allOrders;
    }

    const userEmail = (currentUser.email || '').toLowerCase();
    return allOrders.filter(
      (o) =>
        (o.userId !== undefined && String(o.userId) === String(currentUser.id)) ||
        (userEmail !== '' && o.buyer?.email?.toLowerCase() === userEmail)
    );
  },

  // Save orders
  saveOrders(orders: OrderRecord[]) {
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
  },

  // Get order by code or ID
  getOrder(orderIdOrCode: string): OrderRecord | undefined {
    const orders = this.getOrders();
    return orders.find(o => o.id === orderIdOrCode || o.orderCode === orderIdOrCode);
  },

  // Create new order
  createOrder(payload: {
    event: EventItem;
    buyer: BuyerInfo;
    items: TicketOrderItem[];
    voucherCode?: string;
    discount?: number;
    paymentMethod: string;
  }): OrderRecord {
    const timestamp = Date.now();
    const randomHex = Math.floor(1000 + Math.random() * 9000);
    const orderCode = `ORD-${new Date().getFullYear()}-${randomHex}`;
    
    const subtotal = payload.items.reduce((acc, it) => acc + it.subtotal, 0);
    const serviceFee = Math.round(subtotal * 0.05); // 5% fee
    const discount = payload.discount || 0;
    const totalAmount = Math.max(0, subtotal + serviceFee - discount);

    const expiresAt = new Date(timestamp + 15 * 60 * 1000).toISOString(); // 15 mins expiry

    const currentUser = getCurrentAuthUser();
    const newOrder: OrderRecord = {
      id: orderCode,
      orderCode,
      userId: currentUser?.id,
      eventId: payload.event.id,
      eventTitle: payload.event.title,
      eventDate: payload.event.dateFormatted,
      eventTime: payload.event.time,
      venueName: payload.event.venueName || payload.event.location,
      posterImage: payload.event.posterImage,
      buyer: payload.buyer,
      items: payload.items,
      subtotal,
      serviceFee,
      discount,
      voucherCode: payload.voucherCode,
      totalAmount,
      paymentMethod: payload.paymentMethod,
      paymentGateway: 'MIDTRANS',
      paymentStatus: 'PENDING',
      orderStatus: 'PENDING',
      transactionId: `TRX-${timestamp}`,
      createdAt: new Date().toISOString(),
      expiresAt,
    };

    const currentOrders = readAllOrders();
    this.saveOrders([newOrder, ...currentOrders]);
    return newOrder;
  },

  // Update order status and generate E-Tickets upon payment verification
  verifyAndCompleteOrder(orderIdOrCode: string, transactionId?: string): { success: boolean; order?: OrderRecord; tickets: ETicket[] } {
    const orders = readAllOrders();
    const index = orders.findIndex(o => o.id === orderIdOrCode || o.orderCode === orderIdOrCode);

    if (index === -1) {
      return { success: false, tickets: [] };
    }

    const order = orders[index];
    const updatedOrder: OrderRecord = {
      ...order,
      paymentStatus: 'VERIFIED',
      orderStatus: 'COMPLETED',
      paidAt: new Date().toISOString(),
      transactionId: transactionId || order.transactionId || `TRX-${Date.now()}`,
    };

    orders[index] = updatedOrder;
    this.saveOrders(orders);

    // Auto-generate E-Tickets for this order
    const generatedTickets = this.generateTicketsForOrder(updatedOrder);

    return {
      success: true,
      order: updatedOrder,
      tickets: generatedTickets,
    };
  },

  // Get E-Tickets for current user (or all for ADMIN/PETUGAS)
  getETickets(): ETicket[] {
    const currentUser = getCurrentAuthUser();
    if (!currentUser) return [];

    const allTickets = readAllETickets();
    if (currentUser.role === 'ADMIN' || currentUser.role === 'PETUGAS') {
      return allTickets;
    }

    const userEmail = (currentUser.email || '').toLowerCase();
    return allTickets.filter(
      (t) =>
        (t.userId !== undefined && String(t.userId) === String(currentUser.id)) ||
        (userEmail !== '' && t.holderEmail?.toLowerCase() === userEmail)
    );
  },

  // Save E-Tickets
  saveETickets(tickets: ETicket[]) {
    localStorage.setItem(STORAGE_TICKETS_KEY, JSON.stringify(tickets));
  },

  // Get ticket by ID or code
  getTicket(ticketId: string): ETicket | undefined {
    const tickets = this.getETickets();
    return tickets.find(t => t.id === ticketId || t.ticketCode === ticketId);
  },

  // Generate unique E-Tickets for completed order
  generateTicketsForOrder(order: OrderRecord): ETicket[] {
    const existing = readAllETickets();
    // check if already generated
    const alreadyGenerated = existing.filter(t => t.orderId === order.id || t.orderCode === order.orderCode);
    if (alreadyGenerated.length > 0) {
      return alreadyGenerated;
    }

    const newTickets: ETicket[] = [];
    let ticketCounter = 1;

    for (const item of order.items) {
      for (let i = 0; i < item.quantity; i++) {
        const ticketId = `ARTX-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
        const timestamp = Math.floor(Date.now() / 1000);
        // Cryptographic secure token pattern matching backend checkin format: ticketCode:timestamp:signature
        const dummySig = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        const qrToken = `${ticketId}:${timestamp}:${dummySig}`;

        const ticket: ETicket = {
          id: ticketId,
          ticketCode: ticketId,
          userId: order.userId,
          orderId: order.id,
          orderCode: order.orderCode,
          eventId: order.eventId,
          eventTitle: order.eventTitle,
          eventDate: order.eventDate,
          eventTime: order.eventTime,
          venueName: order.venueName,
          posterImage: order.posterImage,
          categoryName: item.categoryName,
          price: item.price,
          holderName: order.buyer.fullName,
          holderEmail: order.buyer.email,
          holderIdNumber: order.buyer.identityNumber,
          seatOrZone: item.categoryName.includes('VIP') ? 'Zone VIP Deck' : item.categoryName.includes('Tribun') ? `Tribun Row ${String.fromCharCode(64 + ticketCounter)}-${ticketCounter * 2}` : 'Festival Free Standing',
          gateEntrance: item.categoryName.includes('VIP') ? 'Gate VIP / Priority Entrance' : 'Gate Utama Selatan',
          qrToken,
          status: 'VALID',
          createdAt: new Date().toISOString(),
        };

        newTickets.push(ticket);
        ticketCounter++;
      }
    }

    this.saveETickets([...newTickets, ...existing]);
    return newTickets;
  },

  // Validate QR Code (for staff check-in)
  validateTicketQR(qrToken: string): { valid: boolean; message: string; ticket?: ETicket } {
    const tickets = readAllETickets();
    const found = tickets.find(t => t.qrToken === qrToken || qrToken.includes(t.ticketCode));

    if (!found) {
      return { valid: false, message: 'QR Code tidak terdaftar dalam sistem Concertix' };
    }

    if (found.status === 'USED') {
      return {
        valid: false,
        message: `Tiket sudah digunakan pada ${new Date(found.usedAt || Date.now()).toLocaleTimeString()}`,
        ticket: found,
      };
    }

    if (found.status === 'CANCELLED') {
      return { valid: false, message: 'Tiket telah dibatalkan atau direfund', ticket: found };
    }

    return { valid: true, message: 'Tiket VALID! Selamat menonton konser.', ticket: found };
  },

  // Perform check-in scan
  checkInTicket(qrToken: string): { success: boolean; message: string; ticket?: ETicket } {
    const validation = this.validateTicketQR(qrToken);
    if (!validation.valid || !validation.ticket) {
      return { success: false, message: validation.message, ticket: validation.ticket };
    }

    const tickets = readAllETickets();
    const idx = tickets.findIndex(t => t.id === validation.ticket!.id);
    if (idx !== -1) {
      tickets[idx].status = 'USED';
      tickets[idx].usedAt = new Date().toISOString();
      this.saveETickets(tickets);
      return { success: true, message: 'Check-in BERHASIL! Pintu gerbang dibuka.', ticket: tickets[idx] };
    }

    return { success: false, message: 'Gagal memperbarui status tiket' };
  }
};
