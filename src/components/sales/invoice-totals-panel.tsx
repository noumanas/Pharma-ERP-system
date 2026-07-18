"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/utils/money";

export function InvoiceTotalsPanel({
  grossAmount,
  totalDiscount,
  totalGst,
  netTotal,
  cashAmount,
  creditAmount,
  amountReceived = 0,
  readOnly = false,
  onCashChange,
  onCreditChange,
}: {
  grossAmount: number;
  totalDiscount: number;
  totalGst: number;
  netTotal: number;
  cashAmount: number;
  creditAmount: number;
  amountReceived?: number;
  readOnly?: boolean;
  onCashChange: (value: number) => void;
  onCreditChange: (value: number) => void;
}) {
  const balance = netTotal - cashAmount - creditAmount - amountReceived;

  return (
    <div className="grid grid-cols-2 gap-4 rounded-md border p-4 md:grid-cols-4">
      <ReadonlyField label="Gross Amount" value={formatCurrency(grossAmount)} />
      <ReadonlyField label="Discount" value={formatCurrency(totalDiscount)} />
      <ReadonlyField label="GST" value={formatCurrency(totalGst)} />
      <ReadonlyField label="Net Total" value={formatCurrency(netTotal)} emphasize />
      <div className="space-y-2">
        <Label>Cash</Label>
        <Input
          type="number"
          min={0}
          value={cashAmount}
          disabled={readOnly}
          onChange={(e) => onCashChange(Number(e.target.value))}
        />
      </div>
      <div className="space-y-2">
        <Label>Credit</Label>
        <Input
          type="number"
          min={0}
          value={creditAmount}
          disabled={readOnly}
          onChange={(e) => onCreditChange(Number(e.target.value))}
        />
      </div>
      {amountReceived > 0 && <ReadonlyField label="Received Later" value={formatCurrency(amountReceived)} />}
      <ReadonlyField label="Balance" value={formatCurrency(balance)} emphasize />
    </div>
  );
}

function ReadonlyField({ label, value, emphasize }: { label: string; value: string; emphasize?: boolean }) {
  return (
    <div className="space-y-2">
      <Label className="text-muted-foreground">{label}</Label>
      <div className={emphasize ? "text-lg font-semibold" : "text-sm"}>{value}</div>
    </div>
  );
}
