import { z } from "zod";
import { ROLES } from "@/lib/utils/constants";

export const createUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(ROLES),
  branchId: z.string().optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
