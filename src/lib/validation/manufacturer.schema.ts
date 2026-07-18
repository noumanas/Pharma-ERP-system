import { z } from "zod";

export const manufacturerSchema = z.object({
  name: z.string().min(1),
  code: z.string().optional(),
  contactPerson: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().optional(),
});

export type ManufacturerInput = z.infer<typeof manufacturerSchema>;

export const categorySchema = z.object({
  name: z.string().min(1),
  parentId: z.string().optional(),
});
export type CategoryInput = z.infer<typeof categorySchema>;

export const brandSchema = z.object({
  name: z.string().min(1),
});
export type BrandInput = z.infer<typeof brandSchema>;
