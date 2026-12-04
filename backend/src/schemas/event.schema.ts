import { z } from 'zod';

const validDateString = z
  .string({ required_error: 'Tanggal event wajib diisi' })
  .refine((val) => !isNaN(Date.parse(val)), {
    message: 'Format tanggal event tidak valid',
  });

export const createEventSchema = z.object({
  title: z
    .string({ required_error: 'Judul event wajib diisi' })
    .min(3, 'Judul minimal 3 karakter')
    .max(200, 'Judul maksimal 200 karakter')
    .trim(),
  description: z.string().max(10000).trim().optional().nullable(),
  location: z
    .string({ required_error: 'Lokasi wajib diisi' })
    .min(3, 'Lokasi minimal 3 karakter')
    .max(255, 'Lokasi maksimal 255 karakter')
    .trim(),
  city: z.string().max(100).trim().optional().nullable(),
  category: z.string().max(100).trim().optional().nullable(),
  genre: z.string().max(100).trim().optional().nullable(),
  eventDate: validDateString,
  image: z.string().max(500).trim().optional().nullable(),
  artistId: z.coerce
    .number({ required_error: 'Artis wajib dipilih', invalid_type_error: 'ID artis harus berupa angka' })
    .int()
    .positive('ID artis harus bilangan positif'),
  saleStatus: z.enum(['OPEN', 'CLOSED']).optional(),
});

export const updateEventSchema = z.object({
  title: z.string().min(3, 'Judul minimal 3 karakter').max(200).trim().optional(),
  description: z.string().max(10000).trim().optional().nullable(),
  location: z.string().min(3, 'Lokasi minimal 3 karakter').max(255).trim().optional(),
  city: z.string().max(100).trim().optional().nullable(),
  category: z.string().max(100).trim().optional().nullable(),
  genre: z.string().max(100).trim().optional().nullable(),
  eventDate: z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), { message: 'Format tanggal event tidak valid' })
    .optional(),
  image: z.string().max(500).trim().optional().nullable(),
  artistId: z.coerce.number().int().positive('ID artis harus bilangan positif').optional(),
  saleStatus: z.enum(['OPEN', 'CLOSED']).optional(),
  lifecycleStatus: z.enum(['draft', 'published', 'sold_out', 'cancelled', 'finished']).optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
