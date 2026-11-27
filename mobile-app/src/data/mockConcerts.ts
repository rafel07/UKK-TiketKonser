import AsyncStorage from '@react-native-async-storage/async-storage';
import type { MobileConcertItem } from '../components/ConcertCard';
import type { MobileQRTicket } from '../components/QRModal';
import type { PaymentMethodOption } from '../components/PaymentMethodCard';

export const MOBILE_CONCERTS: MobileConcertItem[] = [
  {
    id: '1',
    title: 'Coldplay: Music of the Spheres World Tour',
    subtitle: 'Stadion Utama Gelora Bung Karno',
    category: 'International Concert',
    date: '15 Nov 2026',
    time: '19:30 WIB',
    city: 'Jakarta',
    location: 'Gelora Bung Karno, Jakarta',
    price: 850000,
    img: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1200&auto=format&fit=crop',
    quotaTotal: 500,
    quotaSold: 465, // <10% remaining -> "Hampir habis"
    isFeatured: true,
    description:
      'Nikmati konser spektakuler Music of the Spheres World Tour di Jakarta dengan tata panggung LED 360 derajat dan wristband interaktif.',
    ticketCategories: [
      { id: '1-cat1', name: 'VIP Festival', price: 2500000, quota: 150, sold: 142, benefits: ['Early Entry', 'Official Lanyard'] },
      { id: '1-cat2', name: 'Festival Standing', price: 1450000, quota: 200, sold: 185, benefits: ['Area Festival Tengah'] },
      { id: '1-cat3', name: 'Tribune A', price: 850000, quota: 150, sold: 138, benefits: ['Kursi Bernomor'] },
    ],
  },
  {
    id: '2',
    title: 'Djakarta Warehouse Project (DWP) 2026',
    subtitle: 'The Biggest EDM Festival in Asia',
    category: 'Music Festival',
    date: '11-13 Des 2026',
    time: '16:00 WIB',
    city: 'Jakarta',
    location: 'JIEXPO Kemayoran, Jakarta',
    price: 750000,
    img: 'https://images.unsplash.com/photo-1470229722913-7c092bce6283?q=80&w=800&auto=format&fit=crop',
    quotaTotal: 800,
    quotaSold: 520,
    isFeatured: true,
    description:
      'Festival musik elektronik terbesar se-Asia Tenggara kembali digelar 3 hari penuh dengan line-up DJ internasional terbaik.',
    ticketCategories: [
      { id: '2-ga', name: 'General Admission', price: 750000, quota: 500, sold: 320, benefits: ['Akses semua panggung utama'] },
      { id: '2-vip', name: 'VIP Gold 3-Day Pass', price: 1950000, quota: 300, sold: 200, benefits: ['VIP Lounge', 'Fast Track Gate'] },
    ],
  },
  {
    id: '3',
    title: 'Sheila On 7: Tunggu Aku Di Solo',
    subtitle: 'Konser Nostalgia Penuh Cinta',
    category: 'Pop Music',
    date: '22 Okt 2026',
    time: '19:00 WIB',
    city: 'Solo',
    location: 'Stadion Manahan, Solo',
    price: 350000,
    img: 'https://images.unsplash.com/photo-1540039155732-68473688fb00?q=80&w=800&auto=format&fit=crop',
    quotaTotal: 400,
    quotaSold: 400, // Sold Out example
    isFeatured: false,
    description:
      'Bernyanyi bersama Sheila On 7 membawakan lagu-lagu hits lintas generasi di Stadion Manahan Solo.',
    ticketCategories: [
      { id: '3-reg', name: 'Regular Tribune', price: 350000, quota: 250, sold: 250 },
      { id: '3-vip', name: 'VIP Seating', price: 750000, quota: 150, sold: 150 },
    ],
  },
  {
    id: '4',
    title: 'Java Jazz Festival 2026',
    subtitle: 'Harmoni Jazz Kelas Dunia',
    category: 'Jazz',
    date: '29 Nov 2026',
    time: '17:00 WIB',
    city: 'Surabaya',
    location: 'Grand City Convex, Surabaya',
    price: 450000,
    img: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?q=80&w=800&auto=format&fit=crop',
    quotaTotal: 350,
    quotaSold: 180,
    isFeatured: true,
    description:
      'Sajian musisi jazz nasional dan internasional dalam suasana panggung intim dan akustik terbaik.',
    ticketCategories: [
      { id: '4-day', name: 'Daily Pass', price: 450000, quota: 250, sold: 130 },
      { id: '4-special', name: 'Special Show', price: 950000, quota: 100, sold: 50 },
    ],
  },
];

export const PAYMENT_METHODS: PaymentMethodOption[] = [
  { id: 'QRIS', label: 'QRIS Instan', subtitle: 'GoPay, OVO, Dana, ShopeePay, Mobile Banking', category: 'QRIS', badge: 'TERCEPAT' },
  { id: 'BCA_VA', label: 'BCA Virtual Account', subtitle: 'Verifikasi otomatis via m-BCA / KlikBCA', category: 'VA' },
  { id: 'MANDIRI_VA', label: 'Mandiri Virtual Account', subtitle: 'Bayar mudah lewat Livin by Mandiri', category: 'VA' },
  { id: 'GOPAY', label: 'GoPay E-Wallet', subtitle: 'Hubungkan langsung ke aplikasi Gojek', category: 'EWALLET' },
  { id: 'CREDIT_CARD', label: 'Kartu Kredit / Debit', subtitle: 'Visa, Mastercard, JCB (3D Secure)', category: 'CARD' },
];

export const MOBILE_FAQS = [
  {
    id: 'refund',
    question: 'Bagaimana kebijakan refund tiket?',
    answer: 'Tiket yang sudah dibeli tidak dapat dibatalkan sepihak. Refund 100% berlaku jika konser dibatalkan promotor.',
  },
  {
    id: 'lost-ticket',
    question: 'Bagaimana jika tiket / QR hilang?',
    answer: 'QR Code tersimpan di menu Tiket dan cache offline. Kamu bisa membukanya kembali kapan saja.',
  },
  {
    id: 'payment-deadline',
    question: 'Berapa lama batas waktu pembayaran?',
    answer: 'Stok tiket ditahan 15 menit saat checkout. Selesaikan sebelum countdown berakhir agar tidak Expired.',
  },
  {
    id: 'venue-entry',
    question: 'Bagaimana cara masuk venue?',
    answer: 'Tunjukkan QR ke petugas di gate untuk ditukar gelang masuk resmi.',
  },
];

export interface MobileOrderRecord {
  id: string;
  orderCode: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  venueName: string;
  categoryName: string;
  quantity: number;
  unitPrice: number;
  adminFee: number;
  total: number;
  paymentMethod: string;
  status: 'pending' | 'paid' | 'expired' | 'failed' | 'refunded';
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  expiresAt: string;
  createdAt: string;
}

const ORDERS_KEY = 'concertix_mobile_orders_v1';
const TICKETS_KEY = 'concertix_mobile_tickets_v1';

export async function getMobileOrders(): Promise<MobileOrderRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(ORDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveMobileOrder(order: MobileOrderRecord): Promise<void> {
  const existing = await getMobileOrders();
  const filtered = existing.filter((o) => o.id !== order.id);
  await AsyncStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...filtered]));
}

export async function getMobileTickets(): Promise<MobileQRTicket[]> {
  try {
    const raw = await AsyncStorage.getItem(TICKETS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function issueMobileTicketsForOrder(order: MobileOrderRecord): Promise<MobileQRTicket[]> {
  const existing = await getMobileTickets();
  const created: MobileQRTicket[] = [];
  for (let i = 0; i < order.quantity; i++) {
    const rand = Math.random().toString(36).substring(2, 10).toUpperCase();
    created.push({
      id: `${order.id}-TKT-${i + 1}`,
      ticketCode: `CTX-${order.orderCode.slice(-4)}-${rand}`,
      qrToken: `CTXQR_${order.id}_${i + 1}_${rand}_${Date.now()}`,
      eventTitle: order.eventTitle,
      eventDate: order.eventDate,
      venueName: order.venueName,
      categoryName: order.categoryName,
      holderName: order.buyerName,
      status: 'active',
    });
  }
  await AsyncStorage.setItem(TICKETS_KEY, JSON.stringify([...created, ...existing]));
  return created;
}
