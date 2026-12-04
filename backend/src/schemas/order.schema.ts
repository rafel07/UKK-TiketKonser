import { z } from 'zod';

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        ticketCategoryId: z.coerce
          .number({ required_error: 'ID kategori tiket wajib diisi', invalid_type_error: 'ID kategori harus berupa angka' })
          .int()
          .positive('ID kategori harus bilangan positif'),
        quantity: z.coerce
          .number({ required_error: 'Jumlah tiket wajib diisi', invalid_type_error: 'Jumlah harus berupa angka' })
          .int('Jumlah harus bilangan bulat')
          .min(1, 'Minimal pesan 1 tiket')
          .max(10, 'Maksimal pesan 10 tiket per kategori'),
      })
    )
    .min(1, 'Minimal pesan 1 item tiket'),
  buyerName: z.string().max(150).trim().optional().nullable(),
  buyerEmail: z.string().email('Format email tidak valid').max(150).trim().optional().nullable(),
  buyerPhone: z.string().max(30).trim().optional().nullable(),
  paymentMethod: z.string().max(50).trim().optional().nullable(),
});

export const payOrderSchema = z.object({
  paymentMethod: z.string().max(50).trim().optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type PayOrderInput = z.infer<typeof payOrderSchema>;
