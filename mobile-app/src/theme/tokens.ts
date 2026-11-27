/**
 * CONCERTIX SHARED DESIGN SYSTEM TOKENS (MOBILE)
 * Identical values to frontend-admin/src/theme/tokens.ts
 */

export const COLORS = {
  // Primary Blue
  blue50: '#eff6ff',
  blue100: '#dbeafe',
  blue200: '#bfdbfe',
  blue300: '#93c5fd',
  blue400: '#60a5fa',
  blue500: '#3b82f6',
  blue600: '#2563eb',
  blue700: '#1d4ed8', // Core Brand Blue
  blue800: '#1e40af',
  blue900: '#1e3a8a',
  blue950: '#0a192f',

  // Accent Gold Yellow
  yellow50: '#fefce8',
  yellow100: '#fef9c3',
  yellow200: '#fef08a',
  yellow300: '#fde047',
  yellow400: '#facc15', // Core Brand Yellow
  yellow500: '#eab308',
  yellow600: '#ca8a04',
  yellow700: '#a16207',

  // Semantic Status
  success: '#10b981',
  successBg: '#ecfdf5',
  warning: '#f59e0b',
  warningBg: '#fffbeb',
  danger: '#ef4444',
  dangerBg: '#fef2f2',
  info: '#0284c7',
  infoBg: '#f0f9ff',

  // Surfaces & Neutrals
  bgPage: '#f8fafc',
  bgCard: '#ffffff',
  bgCardMuted: '#f1f5f9',
  bgInput: '#ffffff',

  textMain: '#0f172a',
  textBody: '#334155',
  textMuted: '#64748b',
  textLight: '#94a3b8',
  textWhite: '#ffffff',

  borderLight: '#e2e8f0',
  borderSubtle: '#f1f5f9',
  borderFocus: '#2563eb',
} as const;

export const RADIUS = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  xxl: 28,
  full: 9999,
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const SHADOWS = {
  sm: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  card: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
} as const;

export const TYPOGRAPHY = {
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    lg: 18,
    xl: 22,
    xxl: 28,
  },
} as const;

export const UI_LABELS = {
  brandName: 'CONCERTIX',
  ticketNote: 'Tunjukkan QR ke petugas untuk ditukar gelang',
  maxTicketsPerOrder: 4,
  checkoutHoldMinutes: 15,
  pollIntervalMs: 5000,
  emptyTicketsTitle: 'Belum ada tiket, yuk cari konser',
  emptyTicketsDesc: 'Tiket konser yang kamu beli akan muncul di sini lengkap dengan QR Code resmi.',
  emptyOrdersTitle: 'Belum ada riwayat pesanan',
  emptyOrdersDesc: 'Pesanan tiket konsermu akan tercatat otomatis di halaman ini.',
} as const;

export function formatIDR(amount: number): string {
  return 'Rp ' + amount.toLocaleString('id-ID');
}
