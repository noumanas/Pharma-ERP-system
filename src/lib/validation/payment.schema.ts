import { z } from "zod";
import { PAYMENT_METHODS } from "@/lib/utils/constants";

export const recordPaymentSchema = z.object({
  amount: z.coerce.number().min(0.01),
  method: z.enum(PAYMENT_METHODS),
  reference: z.string().optional(),
  notes: z.string().optional(),
});

export type RecordPaymentInput = z.infer<typeof recordPaymentSchema>;
export type RecordPaymentFormInput = z.input<typeof recordPaymentSchema>;
