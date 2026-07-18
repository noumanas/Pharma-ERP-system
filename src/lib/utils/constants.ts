export const ROLES = [
  "SUPER_ADMIN",
  "COMPANY_ADMIN",
  "SALESMAN",
  "ACCOUNTANT",
  "WAREHOUSE",
] as const;
export type Role = (typeof ROLES)[number];

export const BATCH_SOURCE_TYPES = [
  "OPENING_STOCK",
  "PURCHASE",
  "TRANSFER",
  "ADJUSTMENT",
] as const;
export type BatchSourceType = (typeof BATCH_SOURCE_TYPES)[number];

export const STOCK_ADJUSTMENT_TYPES = [
  "OPENING",
  "ADJUSTMENT_IN",
  "ADJUSTMENT_OUT",
] as const;
export type StockAdjustmentType = (typeof STOCK_ADJUSTMENT_TYPES)[number];

export const SALES_INVOICE_STATUSES = [
  "DRAFT",
  "HELD",
  "CONFIRMED",
  "PRINTED",
  "CANCELLED",
  "RETURNED",
  "PARTIALLY_RETURNED",
] as const;
export type SalesInvoiceStatus = (typeof SALES_INVOICE_STATUSES)[number];

export const NEAR_EXPIRY_DAYS_THRESHOLD = 90;

export const PAYMENT_METHODS = ["CASH", "CHEQUE", "ONLINE_TRANSFER"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
