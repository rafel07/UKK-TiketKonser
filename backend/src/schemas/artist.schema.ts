import { z } from 'zod';

export const createArtistSchema = z.object({
  name: z
    .string({ required_error: 'Nama artis wajib diisi' })
    .min(2, 'Nama minimal 2 karakter')
    .max(100, 'Nama maksimal 100 karakter')
    .trim(),
  description: z
    .string()
    .max(5000, 'Deskripsi terlalu panjang')
    .trim()
    .optional()
    .nullable(),
  image: z
    .string()
    .url('Format URL gambar tidak valid')
    .max(500, 'URL terlalu panjang')
    .optional()
    .nullable(),
});

export const updateArtistSchema = createArtistSchema.partial();

export type CreateArtistInput = z.infer<typeof createArtistSchema>;
export type UpdateArtistInput = z.infer<typeof updateArtistSchema>;
