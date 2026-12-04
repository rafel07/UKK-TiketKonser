import { z } from 'zod';

export const createCategorySchema = z.object({
  eventId: z.coerce
    .number({ required_error: 'Event wajib dipilih', invalid_type_error: 'ID event harus berupa angka' })
    .int()
    .positive('ID event harus bilangan positif'),
  name: z
    .string({ required_error: 'Nama kategori wajib diisi' })
    .min(2, 'Nama minimal 2 karakter')
    .max(100, 'Nama maksimal 100 karakter')
    .trim(),
  description: z.string().max(500).trim().optional().nullable(),
  price: z.coerce
    .number({ required_error: 'Harga wajib diisi', invalid_type_error: 'Harga harus berupa angka' })
    .min(0, 'Harga minimal 0')
    .max(99999999999.99, 'Harga terlalu besar'),
  quota: z.coerce
    .number({ required_error: 'Kuota wajib diisi', invalid_type_error: 'Kuota harus berupa angka' })
    .int('Kuota harus bilangan bulat')
    .positive('Kuota harus lebih dari 0'),
});

export const updateCategorySchema = z.object({
  eventId: z.coerce.number().int().positive().optional(),
  name: z.string().min(2, 'Nama minimal 2 karakter').max(100).trim().optional(),
  description: z.string().max(500).trim().optional().nullable(),
  price: z.coerce.number().min(0, 'Harga minimal 0').optional(),
  quota: z.coerce.number().int('Kuota harus bilangan bulat').positive('Kuota harus lebih dari 0').optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
