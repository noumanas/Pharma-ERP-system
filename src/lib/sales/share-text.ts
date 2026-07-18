import { format } from "date-fns";
import { formatCurrency } from "@/lib/utils/money";
import type { InvoiceLineDraft } from "@/lib/sales/compute";

type Invoice = {
  invoiceNo: string;
  invoiceDate: string;
  area?: string;
  cashAmount: number;
  creditAmount: number;
  amountReceived: number;
  items: Array<Omit<InvoiceLineDraft, "key" | "stock">>;
};

export function buildInvoiceShareText(
  invoice: Invoice,
  customerLabel: string,
  totals: { netTotal: number },
): string {
  const balance = totals.netTotal - invoice.cashAmount - invoice.creditAmount - invoice.amountReceived;

  const lines = [
    `*Invoice ${invoice.invoiceNo}*`,
    `Date: ${format(new Date(invoice.invoiceDate), "dd-MMM-yyyy")}`,
    `Customer: ${customerLabel}${invoice.area ? ` (${invoice.area})` : ""}`,
    "",
    ...invoice.items.map(
      (item) => `${item.productName} — ${item.qty} x ${formatCurrency(item.tradePrice)} = ${formatCurrency(item.lineTotal)}`,
    ),
    "",
    `Net Total: ${formatCurrency(totals.netTotal)}`,
    `Balance: ${formatCurrency(balance)}`,
    "",
    "Thank you for your business!",
  ];

  return lines.join("\n");
}

export function buildWhatsAppShareUrl(phone: string, text: string): string {
  const digitsOnly = phone.replace(/\D/g, "");
  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(text)}`;
}
