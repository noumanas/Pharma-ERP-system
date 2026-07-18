import { z } from "zod";

export const supplierSchema = z.object({
  code: z.string().optional(),
  name: z.string().min(1),
  contactPerson: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  cnic: z.string().optional(),
  ntnNo: z.string().optional(),
  paymentTerms: z.string().optional(),
  openingBalance: z.coerce.number().default(0),
});

export type SupplierInput = z.infer<typeof supplierSchema>;
export type SupplierFormInput = z.input<typeof supplierSchema>;
