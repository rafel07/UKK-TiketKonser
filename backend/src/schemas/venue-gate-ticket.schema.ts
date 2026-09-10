import { z } from 'zod';

export const createVenueSectionSchema = z.object({
  name: z.string().min(1, 'Nama section harus diisi').max(100),
  code: z.string().min(1, 'Kode section harus diisi').max(50),
  description: z.string().optional(),
  layout_type: z.enum(['SEATING', 'STANDING']),
  total_seats: z.number().int().positive('Total seats harus lebih dari 0'),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Warna harus format hex').optional(),
  position: z.number().int().nonnegative().optional(),
});

export type CreateVenueSectionInput = z.infer<typeof createVenueSectionSchema>;

export const createAccessZoneSchema = z.object({
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(50),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  position: z.number().int().nonnegative().optional(),
});

export type CreateAccessZoneInput = z.infer<typeof createAccessZoneSchema>;

export const createGateSchema = z.object({
  name: z.string().min(1, 'Nama gate harus diisi').max(100),
  code: z.string().min(1, 'Kode gate harus diisi').max(50),
  description: z.string().optional(),
});

export type CreateGateInput = z.infer<typeof createGateSchema>;

export const createTicketTypeSchema = z.object({
  name: z.string().min(1, 'Nama ticket harus diisi').max(100),
  code: z.string().min(1, 'Kode ticket harus diisi').max(50),
  description: z.string().optional(),
  price: z.number().nonnegative('Harga tidak boleh negatif'),
  total_quota: z.number().int().positive('Kuota harus lebih dari 0'),
  layout_type: z.enum(['SEATING', 'STANDING']),
  access_zone_id: z.number().int().optional(),
  section_id: z.number().int().optional(),
  sales_start: z.string().datetime('Format tanggal tidak valid'),
  sales_end: z.string().datetime('Format tanggal tidak valid'),
  max_purchase: z.number().int().positive().optional().default(10),
  min_purchase: z.number().int().positive().optional().default(1),
  benefits: z.string().optional(),
});

export type CreateTicketTypeInput = z.infer<typeof createTicketTypeSchema>;

export const checkInValidationSchema = z.object({
  qr_token: z.string().min(1, 'QR token harus diisi'),
  gate_id: z.number().int().optional(),
  event_id: z.number().int().optional(),
});

export type CheckInValidationInput = z.infer<typeof checkInValidationSchema>;

export const performCheckInSchema = z.object({
  qr_token: z.string().min(1, 'QR token harus diisi'),
  gate_id: z.number().int().optional(),
});

export type PerformCheckInInput = z.infer<typeof performCheckInSchema>;
