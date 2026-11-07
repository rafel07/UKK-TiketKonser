// Artatix Order, E-Ticket & Midtrans Payment Store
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

const STORAGE_ORDERS_KEY = 'artatix_orders_v2';
const STORAGE_TICKETS_KEY = 'artatix_etickets_v2';

// Built-in initial sample tickets so user dashboard & tickets page look rich right away
const INITIAL_ETICKETS: ETicket[] = [
  {
    id: 'TIX-2026-COLD-01',
    ticketCode: 'TIX-2026-COLD-01',
    orderId: 'ORD-2026-1001',
    orderCode: 'ORD-2026-1001',
    eventId: '1',
    eventTitle: 'Coldplay: Music of the Spheres World Tour Jakarta',
    eventDate: '15 November 2026',
    eventTime: '20:00 WIB',
    venueName: 'Gelora Bung Karno Stadium, Jakarta',
    posterImage: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1000&auto=format&fit=crop',
    categoryName: 'Festival (Free Standing)',
    price: 3500000,
    holderName: 'Nadindra Putra',
    holderEmail: 'user@tixy.com',
    holderIdNumber: '3171012908950001',
    seatOrZone: 'Zone Green - Front Stage',
    gateEntrance: 'Gate 4 - Plaza Barat GBK',
    qrToken: 'ARTX:TIX-2026-COLD-01:1731675600:7f8a9b2c3d4e5f6',
    status: 'VALID',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'TIX-2026-DWP-02',
    ticketCode: 'TIX-2026-DWP-02',
    orderId: 'ORD-2026-1002',
    orderCode: 'ORD-2026-1002',
    eventId: '2',
    eventTitle: 'Djakarta Warehouse Project 2026 (DWP Fest)',
    eventDate: '11 - 13 Desember 2026',
    eventTime: '16:00 WIB - Late',
    venueName: 'JIExpo Kemayoran, Jakarta',
    posterImage: 'https://images.unsplash.com/photo-1470229722913-7c092db62220?q=80&w=1000&auto=format&fit=crop',
    categoryName: 'GA Early Entry 3-Day Pass',
    price: 1650000,
    holderName: 'Nadindra Putra',
    holderEmail: 'user@tixy.com',
    holderIdNumber: '3171012908950001',
    seatOrZone: 'All Stages Access',
    gateEntrance: 'Gate B - Hall D Entrance',
    qrToken: 'ARTX:TIX-2026-DWP-02:1733914800:1a2b3c4d5e6f7a8',
    status: 'VALID',
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
  {
    id: 'TIX-2025-LARA-03',
    ticketCode: 'TIX-2025-LARA-03',
    orderId: 'ORD-2025-0994',
    orderCode: 'ORD-2025-0994',
    eventId: '5',
    eventTitle: 'Synchronize Fest 2025',
    eventDate: '04 Oktober 2025',
    eventTime: '15:00 WIB',
    venueName: 'Gambir Expo Kemayoran, Jakarta',
    posterImage: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=1000&auto=format&fit=crop',
    categoryName: 'Daily Pass (Sabtu)',
    price: 450000,
    holderName: 'Nadindra Putra',
    holderEmail: 'user@tixy.com',
    holderIdNumber: '3171012908950001',
    seatOrZone: 'General Stage',
    gateEntrance: 'Gate 2',
    qrToken: 'ARTX:TIX-2025-LARA-03:1696417200:3c4d5e6f7a8b9c0',
    status: 'USED',
    createdAt: new Date(Date.now() - 86400000 * 365).toISOString(),
    usedAt: new Date(Date.now() - 86400000 * 365 + 3600000).toISOString(),
  }
];

const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'ORD-2026-1001',
    orderCode: 'ORD-2026-1001',
    eventId: '1',
    eventTitle: 'Coldplay: Music of the Spheres World Tour Jakarta',
    eventDate: '15 November 2026',
    eventTime: '20:00 WIB',
    venueName: 'Gelora Bung Karno Stadium, Jakarta',
    posterImage: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1000&auto=format&fit=crop',
    buyer: {
      fullName: 'Nadindra Putra',
      email: 'user@tixy.com',
      phoneNumber: '081234567890',
      identityNumber: '3171012908950001',
    },
    items: [
      { categoryId: 102, categoryName: 'Festival (Free Standing)', price: 3500000, quantity: 1, subtotal: 3500000 },
    ],
    subtotal: 3500000,
    serviceFee: 50000,
    discount: 100000,
    voucherCode: 'ARTATIXFIRST',
    totalAmount: 3450000,
    paymentMethod: 'BCA Virtual Account',
    paymentGateway: 'MIDTRANS',
    paymentStatus: 'VERIFIED',
    orderStatus: 'COMPLETED',
    transactionId: 'TRX-MID-992144',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    expiresAt: new Date(Date.now() - 86400000 * 3 + 900000).toISOString(),
    paidAt: new Date(Date.now() - 86400000 * 3 + 300000).toISOString(),
  },
  {
    id: 'ORD-2026-1002',
    orderCode: 'ORD-2026-1002',
    eventId: '2',
    eventTitle: 'Djakarta Warehouse Project 2026 (DWP Fest)',
    eventDate: '11 - 13 Desember 2026',
    eventTime: '16:00 WIB - Late',
    venueName: 'JIExpo Kemayoran, Jakarta',
    posterImage: 'https://images.unsplash.com/photo-1470229722913-7c092db62220?q=80&w=1000&auto=format&fit=crop',
    buyer: {
      fullName: 'Nadindra Putra',
      email: 'user@tixy.com',
      phoneNumber: '081234567890',
      identityNumber: '3171012908950001',
    },
    items: [
      { categoryId: 203, categoryName: 'GA Early Entry 3-Day Pass', price: 1650000, quantity: 1, subtotal: 1650000 },
    ],
    subtotal: 1650000,
    serviceFee: 35000,
    discount: 0,
    totalAmount: 1685000,
    paymentMethod: 'QRIS',
    paymentGateway: 'MIDTRANS',
    paymentStatus: 'VERIFIED',
    orderStatus: 'COMPLETED',
    transactionId: 'TRX-MID-881249',
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    expiresAt: new Date(Date.now() - 86400000 * 7 + 900000).toISOString(),
    paidAt: new Date(Date.now() - 86400000 * 7 + 120000).toISOString(),
  }
];

export const TicketStore = {
  // Get all orders
  getOrders(): OrderRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_ORDERS_KEY);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Failed reading orders from storage', e);
    }
    // initialize
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(INITIAL_ORDERS));
    return INITIAL_ORDERS;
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

    const newOrder: OrderRecord = {
      id: orderCode,
      orderCode,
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

    const currentOrders = this.getOrders();
    this.saveOrders([newOrder, ...currentOrders]);
    return newOrder;
  },

  // Update order status and generate E-Tickets upon payment verification
  verifyAndCompleteOrder(orderIdOrCode: string, transactionId?: string): { success: boolean; order?: OrderRecord; tickets: ETicket[] } {
    const orders = this.getOrders();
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

  // Get all E-Tickets
  getETickets(): ETicket[] {
    try {
      const data = localStorage.getItem(STORAGE_TICKETS_KEY);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Failed reading etickets from storage', e);
    }
    // initialize
    localStorage.setItem(STORAGE_TICKETS_KEY, JSON.stringify(INITIAL_ETICKETS));
    return INITIAL_ETICKETS;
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
    const existing = this.getETickets();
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
    const tickets = this.getETickets();
    const found = tickets.find(t => t.qrToken === qrToken || qrToken.includes(t.ticketCode));

    if (!found) {
      return { valid: false, message: 'QR Code tidak terdaftar dalam sistem Artatix' };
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

    const tickets = this.getETickets();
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
