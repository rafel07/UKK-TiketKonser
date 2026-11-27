  import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const requiredEnvVars = [
  'DATABASE_URL',
  'JWT_SECRET',
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Environment variable ${envVar} is required but not set`);
  }
}

export const env = {
  DATABASE_URL: process.env.DATABASE_URL as string,
  JWT_SECRET: process.env.JWT_SECRET as string,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? '7d',
  EVENT_API_KEY: process.env.EVENT_API_KEY ?? '',
  EVENT_API_BASE_URL: process.env.EVENT_API_BASE_URL ?? 'https://app.ticketmaster.com/discovery/v2',
  PORT: parseInt(process.env.PORT ?? '3000', 10),
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? 'http://localhost:1000',
  UPLOAD_DIR: process.env.UPLOAD_DIR ?? 'uploads',
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  // Midtrans Configuration
  MIDTRANS_SERVER_KEY: process.env.MIDTRANS_SERVER_KEY ?? '',
  MIDTRANS_CLIENT_KEY: process.env.MIDTRANS_CLIENT_KEY ?? '',
  MIDTRANS_IS_PRODUCTION: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  // QR Code Security
  QR_SECRET: process.env.QR_SECRET ?? 'default-qr-secret-key',
};
