import { z } from "zod";

export const salesInvoiceItemSchema = z.object({
  productId: z.string().min(1),
  batchId: z.string().min(1),
  qty: z.coerce.number().min(1),
  bonusQty: z.coerce.number().min(0).default(0),
  discountPercent: z.coerce.number().min(0).max(100).default(0),
});

export const salesInvoiceSchema = z.object({
  branchId: z.string().min(1),
  customerId: z.string().min(1),
  salesmanId: z.string().min(1),
  area: z.string().optional(),
  remarks: z.string().optional(),
  items: z.array(salesInvoiceItemSchema).min(1),
  cashAmount: z.coerce.number().min(0).default(0),
  creditAmount: z.coerce.number().min(0).default(0),
});

export type SalesInvoiceInput = z.infer<typeof salesInvoiceSchema>;

export const draftSalesInvoiceSchema = z.object({
  branchId: z.string().min(1),
  customerId: z.string().optional(),
  salesmanId: z.string().min(1),
  area: z.string().optional(),
  remarks: z.string().optional(),
  items: z.array(salesInvoiceItemSchema.partial({ qty: true, batchId: true, productId: true })).default([]),
  cashAmount: z.coerce.number().min(0).default(0),
  creditAmount: z.coerce.number().min(0).default(0),
});

export type DraftSalesInvoiceInput = z.infer<typeof draftSalesInvoiceSchema>;
