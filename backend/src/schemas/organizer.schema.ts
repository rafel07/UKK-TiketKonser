import { z } from 'zod';

export const createOrganizerSchema = z.object({
  name: z.string().min(1, 'Nama organizer harus diisi').max(150),
  description: z.string().optional().nullable(),
  logo: z.string().url('Logo harus berupa URL valid').optional().nullable(),
});

export const updateOrganizerSchema = z.object({
  name: z.string().min(1).max(150).optional(),
  description: z.string().nullable().optional(),
  logo: z.string().url('Logo harus berupa URL valid').nullable().optional(),
});

export type CreateOrganizerInput = z.infer<typeof createOrganizerSchema>;
export type UpdateOrganizerInput = z.infer<typeof updateOrganizerSchema>;
