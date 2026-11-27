import crypto from 'crypto';

/**
 * Generate a cryptographically random QR token (64 hex chars >= 32 chars minimum).
 * Never uses sequential IDs so tokens cannot be guessed or enumerated.
 */
export const generateCryptographicQrToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Generate a unique human-readable ticket code paired with random entropy.
 */
export const generateTicketCode = (): string => {
  const year = new Date().getFullYear();
  const rand = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `TIX-${year}-${rand}`;
};
