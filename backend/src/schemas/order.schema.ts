import { z } from 'zod';

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        ticketCategoryId: z
          .number({ required_error: 'ID kategori tiket wajib diisi', invalid_type_error: 'ID kategori harus berupa angka' })
          .int()
          .positive('ID kategori harus bilangan positif'),
        quantity: z
          .number({ required_error: 'Jumlah tiket wajib diisi', invalid_type_error: 'Jumlah harus berupa angka' })
          .int('Jumlah harus bilangan bulat')
          .min(1, 'Minimal pesan 1 tiket')
          .max(10, 'Maksimal pesan 10 tiket per kategori'),
      })
    )
    .min(1, 'Minimal pesan 1 item tiket'),
});

export const uploadPaymentProofSchema = z.object({
  // Body validation — file dihandle multer, field ini opsional untuk note
  note: z.string().max(500).optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
