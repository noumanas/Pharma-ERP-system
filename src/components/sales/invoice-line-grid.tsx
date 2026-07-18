"use client";

import { useState } from "react";
import { Check, ChevronsUpDown, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BatchPicker } from "@/components/sales/batch-picker";
import { formatCurrency } from "@/lib/utils/money";
import { recomputeLine, recomputeLineFromDiscountAmount, type InvoiceLineDraft } from "@/lib/sales/compute";

type ProductOption = {
  _id: string;
  name: string;
  barcode?: string;
  packSize?: string;
  gstPercent: number;
};

export function InvoiceLineGrid({
  lines,
  setLines,
  products,
  branchId,
  readOnly = false,
}: {
  lines: InvoiceLineDraft[];
  setLines: (lines: InvoiceLineDraft[]) => void;
  products: ProductOption[];
  branchId: string;
  readOnly?: boolean;
}) {
  function updateLine(index: number, patch: Partial<InvoiceLineDraft>) {
    const next = [...lines];
    next[index] = { ...next[index], ...patch };
    setLines(next);
  }

  function selectProduct(index: number, product: ProductOption) {
    updateLine(index, {
      productId: product._id,
      productName: product.name,
      barcode: product.barcode,
      pack: product.packSize,
      gstPercent: product.gstPercent,
      batchId: "",
      batchNo: "",
      expiryDate: "",
      stock: 0,
      tradePrice: 0,
      retailPrice: 0,
      ...recomputeLine({ tradePrice: 0, qty: lines[index].qty || 1, discountPercent: 0, gstPercent: product.gstPercent }),
    });
  }

  function handleBarcodeEnter(index: number, code: string) {
    const product = products.find((p) => p.barcode === code);
    if (product) selectProduct(index, product);
  }

  function onBatchSelect(
    index: number,
    batch: { _id: string; batchNo: string; expiryDate: string; quantityOnHand: number; tradePrice: number; retailPrice: number },
  ) {
    const line = lines[index];
    const computed = recomputeLine({
      tradePrice: batch.tradePrice,
      qty: line.qty || 1,
      discountPercent: line.discountPercent,
      gstPercent: line.gstPercent,
    });
    updateLine(index, {
      batchId: batch._id,
      batchNo: batch.batchNo,
      expiryDate: batch.expiryDate,
      stock: batch.quantityOnHand,
      tradePrice: batch.tradePrice,
      retailPrice: batch.retailPrice,
      qty: line.qty || 1,
      ...computed,
    });
  }

  function onQtyChange(index: number, qty: number) {
    const line = lines[index];
    updateLine(index, { qty, ...recomputeLine({ ...line, qty }) });
  }

  function onDiscountPercentChange(index: number, discountPercent: number) {
    const line = lines[index];
    updateLine(index, { discountPercent, ...recomputeLine({ ...line, discountPercent }) });
  }

  function onDiscountAmountChange(index: number, discountAmount: number) {
    const line = lines[index];
    updateLine(index, { ...recomputeLineFromDiscountAmount(line, discountAmount) });
  }

  function addRow() {
    setLines([
      ...lines,
      {
        key: crypto.randomUUID(),
        productId: "",
        productName: "",
        batchId: "",
        batchNo: "",
        expiryDate: "",
        stock: 0,
        qty: 1,
        bonusQty: 0,
        discountPercent: 0,
        discountAmount: 0,
        tradePrice: 0,
        retailPrice: 0,
        netPrice: 0,
        gstPercent: 0,
        gstAmount: 0,
        lineTotal: 0,
      },
    ]);
  }

  function removeRow(index: number) {
    setLines(lines.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-28">Barcode</TableHead>
              <TableHead className="w-56">Product</TableHead>
              <TableHead className="w-44">Batch</TableHead>
              <TableHead className="w-20">Stock</TableHead>
              <TableHead className="w-16">Pack</TableHead>
              <TableHead className="w-16">Qty</TableHead>
              <TableHead className="w-16">Bonus</TableHead>
              <TableHead className="w-16">Disc %</TableHead>
              <TableHead className="w-24">Disc Amt</TableHead>
              <TableHead className="w-24">Trade Price</TableHead>
              <TableHead className="w-24">Net Price</TableHead>
              <TableHead className="w-16">GST %</TableHead>
              <TableHead className="w-24">Total</TableHead>
              {!readOnly && <TableHead className="w-10" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {lines.map((line, index) => (
              <TableRow key={line.key}>
                <TableCell>
                  <Input
                    className="h-8"
                    defaultValue={line.barcode}
                    disabled={readOnly}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleBarcodeEnter(index, (e.target as HTMLInputElement).value);
                    }}
                  />
                </TableCell>
                <TableCell>
                  {readOnly ? (
                    line.productName
                  ) : (
                    <ProductCombobox
                      products={products}
                      value={line.productId}
                      label={line.productName}
                      onSelect={(p) => selectProduct(index, p)}
                    />
                  )}
                </TableCell>
                <TableCell>
                  {readOnly ? (
                    line.batchNo
                  ) : (
                    <BatchPicker
                      productId={line.productId}
                      branchId={branchId}
                      value={line.batchId}
                      onSelect={(batch) => onBatchSelect(index, batch)}
                    />
                  )}
                </TableCell>
                <TableCell>{line.stock}</TableCell>
                <TableCell>{line.pack ?? "-"}</TableCell>
                <TableCell>
                  <Input
                    className="h-8 w-16"
                    type="number"
                    min={1}
                    max={line.stock || undefined}
                    value={line.qty}
                    disabled={readOnly}
                    onChange={(e) => onQtyChange(index, Number(e.target.value))}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    className="h-8 w-16"
                    type="number"
                    min={0}
                    value={line.bonusQty}
                    disabled={readOnly}
                    onChange={(e) => updateLine(index, { bonusQty: Number(e.target.value) })}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    className="h-8 w-16"
                    type="number"
                    min={0}
                    max={100}
                    value={line.discountPercent}
                    disabled={readOnly}
                    onChange={(e) => onDiscountPercentChange(index, Number(e.target.value))}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    className="h-8 w-24"
                    type="number"
                    min={0}
                    value={line.discountAmount}
                    disabled={readOnly}
                    onChange={(e) => onDiscountAmountChange(index, Number(e.target.value))}
                  />
                </TableCell>
                <TableCell>{formatCurrency(line.tradePrice)}</TableCell>
                <TableCell>{formatCurrency(line.netPrice)}</TableCell>
                <TableCell>{line.gstPercent}</TableCell>
                <TableCell className="font-medium">{formatCurrency(line.lineTotal)}</TableCell>
                {!readOnly && (
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={() => removeRow(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {!readOnly && (
        <Button variant="outline" size="sm" onClick={addRow}>
          Add Line
        </Button>
      )}
    </div>
  );
}

function ProductCombobox({
  products,
  value,
  label,
  onSelect,
}: {
  products: ProductOption[];
  value: string;
  label: string;
  onSelect: (product: ProductOption) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="outline" role="combobox" className="h-8 w-full justify-between font-normal" />}>
        <span className="truncate">{label || "Select product"}</span>
        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0">
        <Command>
          <CommandInput placeholder="Search product..." />
          <CommandList>
            <CommandEmpty>No products found.</CommandEmpty>
            <CommandGroup>
              {products.map((p) => (
                <CommandItem
                  key={p._id}
                  value={p.name}
                  onSelect={() => {
                    onSelect(p);
                    setOpen(false);
                  }}
                >
                  <Check className={cn("mr-2 h-4 w-4", value === p._id ? "opacity-100" : "opacity-0")} />
                  {p.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
