import { z } from "zod";

export const branchSchema = z.object({
  name: z.string().min(1),
  code: z.string().min(1),
  address: z.string().optional(),
  city: z.string().optional(),
  isWarehouse: z.coerce.boolean().default(false),
});

export type BranchInput = z.infer<typeof branchSchema>;
export type BranchFormInput = z.input<typeof branchSchema>;
