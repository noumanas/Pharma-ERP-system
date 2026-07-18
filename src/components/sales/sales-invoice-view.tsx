"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { InvoiceLineGrid } from "@/components/sales/invoice-line-grid";
import { InvoiceTotalsPanel } from "@/components/sales/invoice-totals-panel";
import { InvoiceReceiptPrint } from "@/components/sales/invoice-receipt-print";
import { ShareWhatsAppDialog } from "@/components/sales/share-whatsapp-dialog";
import { RecordPaymentDialog } from "@/components/sales/record-payment-dialog";
import { computeInvoiceTotals, type InvoiceLineDraft } from "@/lib/sales/compute";
import { buildInvoiceShareText } from "@/lib/sales/share-text";
import { formatCurrency } from "@/lib/utils/money";

type Invoice = {
  _id: string;
  invoiceNo: string;
  invoiceDate: string;
  status: string;
  customerId?: { shopName: string; area: string; phone?: string } | string;
  salesmanId?: { name: string } | string;
  area?: string;
  remarks?: string;
  cashAmount: number;
  creditAmount: number;
  amountReceived: number;
  balanceAmount: number;
  items: Array<Omit<InvoiceLineDraft, "key" | "stock">>;
};

type Organization = { name: string; phone?: string; address?: string } | null;

type PaymentRecord = {
  _id: string;
  amount: number;
  method: string;
  reference?: string;
  receivedAt: string;
  createdBy?: { name: string } | string;
};

export function SalesInvoiceView({
  invoice,
  organization,
  payments = [],
}: {
  invoice: Invoice;
  organization: Organization;
  payments?: PaymentRecord[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const lines: InvoiceLineDraft[] = invoice.items.map((item) => ({
    key: crypto.randomUUID(),
    stock: 0,
    ...item,
  }));
  const totals = computeInvoiceTotals(lines);

  const customerLabel = typeof invoice.customerId === "object" ? invoice.customerId.shopName : "";
  const customerPhone = typeof invoice.customerId === "object" ? invoice.customerId.phone : undefined;
  const salesmanLabel = typeof invoice.salesmanId === "object" ? invoice.salesmanId.name : "";
  const shareText = buildInvoiceShareText(invoice, customerLabel, totals);

  async function runAction(action: "print" | "cancel" | "return") {
    setLoading(action);
    try {
      const res = await fetch(`/api/sales/${invoice._id}/${action}`, { method: "POST" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        toast.error(body.error ?? `Failed to ${action} invoice`);
        return;
      }
      toast.success(`Invoice ${action === "print" ? "printed" : action}ed`);
      router.refresh();
      if (action === "print") window.print();
    } finally {
      setLoading(null);
    }
  }

  return (
    <div>
      {/* Screen view */}
      <div className="space-y-4 print:hidden">
        <div className="flex flex-col gap-3 rounded-md border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="text-lg font-semibold">Invoice {invoice.invoiceNo}</div>
            <div className="text-sm text-muted-foreground">
              {format(new Date(invoice.invoiceDate), "dd-MMM-yyyy")} · {customerLabel} ({invoice.area}) ·{" "}
              {salesmanLabel}
            </div>
            {invoice.remarks && <div className="mt-1 text-sm text-muted-foreground">{invoice.remarks}</div>}
          </div>
          <Badge className="w-fit">{invoice.status}</Badge>
        </div>

        <InvoiceLineGrid lines={lines} setLines={() => {}} products={[]} branchId="" readOnly />
        <InvoiceTotalsPanel
          grossAmount={totals.grossAmount}
          totalDiscount={totals.totalDiscount}
          totalGst={totals.totalGst}
          netTotal={totals.netTotal}
          cashAmount={invoice.cashAmount}
          creditAmount={invoice.creditAmount}
          amountReceived={invoice.amountReceived}
          readOnly
          onCashChange={() => {}}
          onCreditChange={() => {}}
        />

        {payments.length > 0 && (
          <div className="rounded-md border p-4">
            <div className="mb-2 text-sm font-medium">Payment History</div>
            <div className="space-y-1 text-sm">
              {payments.map((p) => (
                <div key={p._id} className="flex flex-wrap items-center justify-between gap-2 text-muted-foreground">
                  <span>
                    {format(new Date(p.receivedAt), "dd-MMM-yyyy")} · {p.method.replace("_", " ")}
                    {p.reference ? ` · Ref ${p.reference}` : ""}
                  </span>
                  <span className="font-medium text-foreground">{formatCurrency(p.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          {(invoice.status === "CONFIRMED" || invoice.status === "PRINTED") && (
            <>
              <Button variant="outline" disabled={!!loading} onClick={() => runAction("print")}>
                {loading === "print" ? "Printing..." : "Print Invoice"}
              </Button>
              <Button variant="outline" disabled={!!loading} onClick={() => runAction("return")}>
                {loading === "return" ? "Returning..." : "Return Invoice"}
              </Button>
              <Button variant="destructive" disabled={!!loading} onClick={() => runAction("cancel")}>
                {loading === "cancel" ? "Cancelling..." : "Cancel Invoice"}
              </Button>
              <ShareWhatsAppDialog defaultPhone={customerPhone} shareText={shareText} />
              {invoice.balanceAmount > 0 && (
                <RecordPaymentDialog invoiceId={invoice._id} balanceAmount={invoice.balanceAmount} />
              )}
            </>
          )}
        </div>
      </div>

      {/* Thermal receipt — only rendered for print */}
      <div className="hidden print:block">
        <InvoiceReceiptPrint invoice={invoice} organization={organization} totals={totals} />
      </div>
    </div>
  );
}
