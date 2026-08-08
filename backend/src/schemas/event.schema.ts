import { z } from 'zod';

export const createEventSchema = z.object({
  title: z
    .string({ required_error: 'Judul event wajib diisi' })
    .min(3, 'Judul minimal 3 karakter')
    .max(200, 'Judul maksimal 200 karakter')
    .trim(),
  description: z
    .string()
    .max(10000, 'Deskripsi terlalu panjang')
    .trim()
    .optional()
    .nullable(),
  location: z
    .string({ required_error: 'Lokasi wajib diisi' })
    .min(3, 'Lokasi minimal 3 karakter')
    .max(255, 'Lokasi maksimal 255 karakter')
    .trim(),
  eventDate: z
    .string({ required_error: 'Tanggal event wajib diisi' })
    .datetime({ message: 'Format tanggal tidak valid, gunakan ISO 8601 (contoh: 2026-09-20T19:00:00.000Z)' }),
  image: z
    .string()
    .url('Format URL gambar tidak valid')
    .max(500, 'URL terlalu panjang')
    .optional()
    .nullable(),
  artistId: z
    .number({ required_error: 'ID artis wajib diisi', invalid_type_error: 'ID artis harus berupa angka' })
    .int()
    .positive('ID artis harus bilangan positif'),
});

export const updateEventSchema = z.object({
  title: z
    .string()
    .min(3, 'Judul minimal 3 karakter')
    .max(200, 'Judul maksimal 200 karakter')
    .trim()
    .optional(),
  description: z
    .string()
    .max(10000, 'Deskripsi terlalu panjang')
    .trim()
    .optional()
    .nullable(),
  location: z
    .string()
    .min(3, 'Lokasi minimal 3 karakter')
    .max(255, 'Lokasi maksimal 255 karakter')
    .trim()
    .optional(),
  eventDate: z
    .string()
    .datetime({ message: 'Format tanggal tidak valid, gunakan ISO 8601' })
    .optional(),
  image: z
    .string()
    .url('Format URL gambar tidak valid')
    .max(500)
    .optional()
    .nullable(),
  artistId: z
    .number({ invalid_type_error: 'ID artis harus berupa angka' })
    .int()
    .positive('ID artis harus bilangan positif')
    .optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
