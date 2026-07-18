import { z } from "zod";

export const customerSchema = z.object({
  code: z.string().optional(),
  shopName: z.string().min(1),
  ownerName: z.string().optional(),
  area: z.string().min(1),
  city: z.string().optional(),
  licenseNo: z.string().optional(),
  drugLicenseExpiry: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  creditLimit: z.coerce.number().min(0).default(0),
  recoveryDays: z.coerce.number().min(0).default(0),
  openingBalance: z.coerce.number().default(0),
  defaultSalesmanId: z.string().optional(),
});

export type CustomerInput = z.infer<typeof customerSchema>;
export type CustomerFormInput = z.input<typeof customerSchema>;
