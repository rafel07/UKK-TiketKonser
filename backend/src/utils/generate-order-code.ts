import { randomBytes } from 'crypto';

/**
 * Generate kode order unik.
 * Format: TKT-{YYYYMMDD}-{RANDOM_HEX_6}
 * Contoh: TKT-20260730-A3F9B2
 */
export const generateOrderCode = (): string => {
  const date = new Date();
  const datePart = date.toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = randomBytes(3).toString('hex').toUpperCase();
  return `TKT-${datePart}-${randomPart}`;
};
