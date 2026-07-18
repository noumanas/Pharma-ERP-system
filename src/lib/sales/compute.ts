import { round2 } from "@/lib/utils/money";

export type InvoiceLineDraft = {
  key: string;
  productId: string;
  productName: string;
  barcode?: string;
  batchId: string;
  batchNo: string;
  expiryDate: string;
  stock: number;
  pack?: string;
  qty: number;
  bonusQty: number;
  discountPercent: number;
  discountAmount: number;
  tradePrice: number;
  retailPrice: number;
  netPrice: number;
  gstPercent: number;
  gstAmount: number;
  lineTotal: number;
};

export function recomputeLine(
  line: Pick<InvoiceLineDraft, "tradePrice" | "qty" | "discountPercent" | "gstPercent">,
): Pick<InvoiceLineDraft, "discountAmount" | "netPrice" | "gstAmount" | "lineTotal"> {
  const qty = line.qty || 0;
  const lineGross = round2(line.tradePrice * qty);
  const discountAmount = round2((lineGross * line.discountPercent) / 100);
  const taxable = round2(lineGross - discountAmount);
  const netPrice = qty > 0 ? round2(taxable / qty) : 0;
  const gstAmount = round2((taxable * line.gstPercent) / 100);
  const lineTotal = round2(taxable + gstAmount);
  return { discountAmount, netPrice, gstAmount, lineTotal };
}

export function recomputeLineFromDiscountAmount(
  line: Pick<InvoiceLineDraft, "tradePrice" | "qty" | "gstPercent">,
  discountAmount: number,
): Pick<InvoiceLineDraft, "discountPercent" | "discountAmount" | "netPrice" | "gstAmount" | "lineTotal"> {
  const qty = line.qty || 0;
  const lineGross = round2(line.tradePrice * qty);
  const discountPercent = lineGross > 0 ? round2((discountAmount / lineGross) * 100) : 0;
  const taxable = round2(lineGross - discountAmount);
  const netPrice = qty > 0 ? round2(taxable / qty) : 0;
  const gstAmount = round2((taxable * line.gstPercent) / 100);
  const lineTotal = round2(taxable + gstAmount);
  return { discountPercent, discountAmount, netPrice, gstAmount, lineTotal };
}

export function computeInvoiceTotals(items: InvoiceLineDraft[]) {
  const grossAmount = round2(items.reduce((sum, i) => sum + i.tradePrice * i.qty, 0));
  const totalDiscount = round2(items.reduce((sum, i) => sum + i.discountAmount, 0));
  const totalGst = round2(items.reduce((sum, i) => sum + i.gstAmount, 0));
  const netTotal = round2(items.reduce((sum, i) => sum + i.lineTotal, 0));
  return { grossAmount, totalDiscount, totalGst, netTotal };
}
