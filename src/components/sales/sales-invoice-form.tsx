"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { InvoiceHeaderFields } from "@/components/sales/invoice-header-fields";
import { InvoiceLineGrid } from "@/components/sales/invoice-line-grid";
import { InvoiceTotalsPanel } from "@/components/sales/invoice-totals-panel";
import { computeInvoiceTotals, type InvoiceLineDraft } from "@/lib/sales/compute";

type Customer = { _id: string; shopName: string; area: string };
type Salesman = { _id: string; name: string };
type ProductOption = { _id: string; name: string; barcode?: string; packSize?: string; gstPercent: number };

type ExistingInvoice = {
  _id: string;
  invoiceNo: string;
  status: string;
  customerId?: { _id: string; shopName: string; area: string } | string;
  salesmanId?: { _id: string; name: string } | string;
  area?: string;
  remarks?: string;
  cashAmount: number;
  creditAmount: number;
  items: Array<{
    productId: string;
    productName: string;
    barcode?: string;
    batchId: string;
    batchNo: string;
    expiryDate: string;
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
  }>;
};

function toLineDraft(item: ExistingInvoice["items"][number]): InvoiceLineDraft {
  return { key: crypto.randomUUID(), stock: 0, ...item };
}

export function SalesInvoiceForm({
  branchId,
  currentUserId,
  customers,
  salesmen,
  products,
  existingInvoice,
}: {
  branchId: string;
  currentUserId: string;
  customers: Customer[];
  salesmen: Salesman[];
  products: ProductOption[];
  existingInvoice?: ExistingInvoice;
}) {
  const router = useRouter();
  const [customerId, setCustomerId] = useState(
    typeof existingInvoice?.customerId === "object" ? existingInvoice.customerId._id : "",
  );
  const [customerLabel, setCustomerLabel] = useState(
    typeof existingInvoice?.customerId === "object" ? existingInvoice.customerId.shopName : "",
  );
  const [salesmanId, setSalesmanId] = useState(
    typeof existingInvoice?.salesmanId === "object" ? existingInvoice.salesmanId._id : currentUserId,
  );
  const [area, setArea] = useState(existingInvoice?.area ?? "");
  const [remarks, setRemarks] = useState(existingInvoice?.remarks ?? "");
  const [cashAmount, setCashAmount] = useState(existingInvoice?.cashAmount ?? 0);
  const [creditAmount, setCreditAmount] = useState(existingInvoice?.creditAmount ?? 0);
  const [lines, setLines] = useState<InvoiceLineDraft[]>(
    existingInvoice?.items.map(toLineDraft) ?? [],
  );
  const [saving, setSaving] = useState<string | null>(null);

  const totals = useMemo(() => computeInvoiceTotals(lines), [lines]);

  function buildPayload(finalize: boolean) {
    return {
      branchId,
      customerId: customerId || undefined,
      salesmanId,
      area,
      remarks,
      cashAmount,
      creditAmount,
      finalize,
      items: lines
        .filter((l) => l.productId && l.batchId && l.qty > 0)
        .map((l) => ({
          productId: l.productId,
          batchId: l.batchId,
          qty: l.qty,
          bonusQty: l.bonusQty,
          discountPercent: l.discountPercent,
        })),
    };
  }

  async function save(status: "DRAFT" | "HELD") {
    if (!salesmanId) {
      toast.error("Select a salesman before saving");
      return;
    }
    setSaving(status);
    try {
      const payload = { ...buildPayload(false), status };
      const res = existingInvoice
        ? await fetch(`/api/sales/${existingInvoice._id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/sales", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        toast.error(body.error ?? "Failed to save invoice");
        return;
      }

      toast.success(status === "HELD" ? "Invoice held" : "Draft saved");

      router.push("/sales");
    } finally {
      setSaving(null);
    }
  }

  async function confirmAndPrint() {
    if (!salesmanId) {
      toast.error("Select a salesman before confirming");
      return;
    }
    if (!customerId) {
      toast.error("Select a customer before confirming");
      return;
    }
    if (lines.length === 0 || lines.some((l) => !l.batchId)) {
      toast.error("Every line needs a product and batch selected");
      return;
    }

    setSaving("CONFIRM");
    try {
      const payload = buildPayload(true);
      const createRes = existingInvoice
        ? await fetch(`/api/sales/${existingInvoice._id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/sales", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...payload, status: "DRAFT" }),
          });

      if (!createRes.ok) {
        const body = await createRes.json().catch(() => ({}));
        toast.error(body.error ?? "Failed to save invoice");
        return;
      }
      const created = await createRes.json();
      const invoiceId = created.invoice._id;

      const confirmRes = await fetch(`/api/sales/${invoiceId}/confirm`, { method: "POST" });
      if (!confirmRes.ok) {
        const body = await confirmRes.json().catch(() => ({}));
        toast.error(body.error ?? "Failed to confirm invoice");
        return;
      }

      toast.success("Invoice confirmed");
      router.push(`/sales/${invoiceId}`);
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="space-y-4">
      <InvoiceHeaderFields
        invoiceNo={existingInvoice?.invoiceNo}
        invoiceDate={format(new Date(), "dd-MMM-yyyy")}
        customerId={customerId}
        customerLabel={customerLabel}
        salesmanId={salesmanId}
        area={area}
        remarks={remarks}
        customers={customers}
        salesmen={salesmen}
        onCustomerChange={(c) => {
          setCustomerId(c._id);
          setCustomerLabel(c.shopName);
          setArea(c.area);
        }}
        onSalesmanChange={setSalesmanId}
        onAreaChange={setArea}
        onRemarksChange={setRemarks}
      />
      <InvoiceLineGrid lines={lines} setLines={setLines} products={products} branchId={branchId} />
      <InvoiceTotalsPanel
        grossAmount={totals.grossAmount}
        totalDiscount={totals.totalDiscount}
        totalGst={totals.totalGst}
        netTotal={totals.netTotal}
        cashAmount={cashAmount}
        creditAmount={creditAmount}
        onCashChange={setCashAmount}
        onCreditChange={setCreditAmount}
      />
      <div className="flex justify-end gap-2">
        <Button variant="outline" disabled={!!saving} onClick={() => save("DRAFT")}>
          {saving === "DRAFT" ? "Saving..." : "Save Draft"}
        </Button>
        <Button variant="secondary" disabled={!!saving} onClick={() => save("HELD")}>
          {saving === "HELD" ? "Holding..." : "Hold Invoice"}
        </Button>
        <Button disabled={!!saving} onClick={confirmAndPrint}>
          {saving === "CONFIRM" ? "Confirming..." : "Confirm & Print"}
        </Button>
      </div>
    </div>
  );
}
