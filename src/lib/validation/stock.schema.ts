import { z } from "zod";

export const openingStockSchema = z.object({
  branchId: z.string().min(1),
  productId: z.string().min(1),
  batchNo: z.string().min(1),
  manufactureDate: z.string().optional(),
  expiryDate: z.string().min(1),
  costPrice: z.coerce.number().min(0),
  tradePrice: z.coerce.number().min(0),
  retailPrice: z.coerce.number().min(0),
  wholesalePrice: z.coerce.number().min(0).optional(),
  quantity: z.coerce.number().min(1),
});

export type OpeningStockInput = z.infer<typeof openingStockSchema>;
export type OpeningStockFormInput = z.input<typeof openingStockSchema>;

export const stockAdjustmentSchema = z.object({
  batchId: z.string().min(1),
  type: z.enum(["ADJUSTMENT_IN", "ADJUSTMENT_OUT"]),
  quantity: z.coerce.number().min(1),
  reason: z.string().min(1),
});

export type StockAdjustmentInput = z.infer<typeof stockAdjustmentSchema>;
