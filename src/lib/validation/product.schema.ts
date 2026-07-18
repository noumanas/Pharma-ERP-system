import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(1),
  genericName: z.string().optional(),
  formulation: z.string().optional(),
  packSize: z.string().optional(),
  unit: z.string().optional(),
  manufacturerId: z.string().min(1),
  categoryId: z.string().optional(),
  brandId: z.string().optional(),
  barcode: z
    .string()
    .optional()
    .transform((v) => (v === "" ? undefined : v)),
  sku: z.string().optional(),
  gstPercent: z.coerce.number().min(0).default(0),
  minStockLevel: z.coerce.number().min(0).default(0),
  defaultPurchasePrice: z.coerce.number().min(0).default(0),
  defaultTradePrice: z.coerce.number().min(0).default(0),
  defaultRetailPrice: z.coerce.number().min(0).default(0),
  defaultWholesalePrice: z.coerce.number().min(0).default(0),
  minimumPrice: z.coerce.number().min(0).default(0),
  storageCondition: z.string().optional(),
  imageUrl: z.string().optional(),
});

export type ProductInput = z.infer<typeof productSchema>;
export type ProductFormInput = z.input<typeof productSchema>;
