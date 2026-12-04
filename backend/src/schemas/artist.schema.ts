import { z } from 'zod';

export const createArtistSchema = z.object({
  name: z
    .string({ required_error: 'Nama artis wajib diisi' })
    .min(2, 'Nama minimal 2 karakter')
    .max(150, 'Nama maksimal 150 karakter')
    .trim(),
  genre: z.string().max(100).trim().optional().nullable(),
  description: z.string().max(5000).trim().optional().nullable(),
  image: z.string().max(500).trim().optional().nullable(),
});

export const updateArtistSchema = createArtistSchema.partial();

export type CreateArtistInput = z.infer<typeof createArtistSchema>;
export type UpdateArtistInput = z.infer<typeof updateArtistSchema>;
