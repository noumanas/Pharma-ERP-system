import { format } from "date-fns";
import { formatCurrency } from "@/lib/utils/money";
import type { InvoiceLineDraft } from "@/lib/sales/compute";

type Organization = { name: string; phone?: string; address?: string } | null;

type Invoice = {
  invoiceNo: string;
  invoiceDate: string;
  customerId?: { shopName: string; area: string; phone?: string } | string;
  salesmanId?: { name: string } | string;
  area?: string;
  remarks?: string;
  cashAmount: number;
  creditAmount: number;
  amountReceived: number;
  items: Array<Omit<InvoiceLineDraft, "key" | "stock">>;
};

export function InvoiceReceiptPrint({
  invoice,
  organization,
  totals,
}: {
  invoice: Invoice;
  organization: Organization;
  totals: { grossAmount: number; totalDiscount: number; totalGst: number; netTotal: number };
}) {
  const customerLabel = typeof invoice.customerId === "object" ? invoice.customerId.shopName : "";
  const customerArea = typeof invoice.customerId === "object" ? invoice.customerId.area : invoice.area;
  const salesmanLabel = typeof invoice.salesmanId === "object" ? invoice.salesmanId.name : "";
  const balance = totals.netTotal - invoice.cashAmount - invoice.creditAmount - invoice.amountReceived;

  return (
    <div className="mx-auto w-[72mm] font-mono text-[11px] leading-tight text-black">
      <div className="text-center">
        <div className="text-[13px] font-bold">{organization?.name ?? "Pharma Distributors"}</div>
        {organization?.address && <div>{organization.address}</div>}
        {organization?.phone && <div>{organization.phone}</div>}
      </div>

      <Divider />

      <Row label="Invoice #" value={invoice.invoiceNo} />
      <Row label="Date" value={format(new Date(invoice.invoiceDate), "dd-MMM-yyyy HH:mm")} />
      <Row label="Customer" value={customerLabel || "-"} />
      {customerArea && <Row label="Area" value={customerArea} />}
      <Row label="Salesman" value={salesmanLabel || "-"} />

      <Divider />

      {invoice.items.map((item, idx) => (
        <div key={idx} className="mb-1.5">
          <div className="font-semibold">{item.productName}</div>
          <div className="flex justify-between">
            <span>
              {item.qty} x {formatCurrency(item.tradePrice)}
              {item.bonusQty > 0 ? ` (+${item.bonusQty} bonus)` : ""}
            </span>
            <span>{formatCurrency(item.lineTotal)}</span>
          </div>
          <div className="text-[10px] text-neutral-600">
            Batch {item.batchNo} · Exp {format(new Date(item.expiryDate), "MMM-yy")}
            {item.discountPercent > 0 ? ` · Disc ${item.discountPercent}%` : ""}
          </div>
        </div>
      ))}

      <Divider />

      <Row label="Gross Amount" value={formatCurrency(totals.grossAmount)} />
      <Row label="Discount" value={formatCurrency(totals.totalDiscount)} />
      <Row label="GST" value={formatCurrency(totals.totalGst)} />
      <Row label="Net Total" value={formatCurrency(totals.netTotal)} bold />

      <Divider dashed />

      <Row label="Cash" value={formatCurrency(invoice.cashAmount)} />
      <Row label="Credit" value={formatCurrency(invoice.creditAmount)} />
      <Row label="Balance" value={formatCurrency(balance)} bold />

      {invoice.remarks && (
        <>
          <Divider dashed />
          <div>{invoice.remarks}</div>
        </>
      )}

      <Divider />
      <div className="text-center">Thank you for your business!</div>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "font-bold" : ""}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function Divider({ dashed = false }: { dashed?: boolean }) {
  return <div className={`my-1 border-t ${dashed ? "border-dashed" : "border-solid"} border-black/60`} />;
}
