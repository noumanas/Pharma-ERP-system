"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { format, differenceInCalendarDays } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DataTable } from "@/components/shared/data-table";
import {
  openingStockSchema,
  type OpeningStockInput,
  type OpeningStockFormInput,
} from "@/lib/validation/stock.schema";
import { formatCurrency } from "@/lib/utils/money";

type Batch = {
  _id: string;
  batchNo: string;
  expiryDate: string;
  quantityOnHand: number;
  costPrice: number;
  tradePrice: number;
  retailPrice: number;
  productId?: { _id: string; name: string; packSize?: string };
  branchId?: { _id: string; name: string; code: string };
};

type LowStockEntry = {
  product: { _id: string; name: string; minStockLevel: number };
  totalOnHand: number;
};

type Branch = { _id: string; name: string; code: string };
type Product = { _id: string; name: string };

export function InventoryPageClient({
  batches,
  nearExpiry,
  lowStock,
  branches,
  products,
  canManageStock,
}: {
  batches: Batch[];
  nearExpiry: Batch[];
  lowStock: LowStockEntry[];
  branches: Branch[];
  products: Product[];
  canManageStock: boolean;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Inventory</h1>
        {canManageStock && <OpeningStockDialog branches={branches} products={products} />}
      </div>
      <Tabs defaultValue="stock">
        <div className="overflow-x-auto">
          <TabsList>
            <TabsTrigger value="stock">Stock by Batch</TabsTrigger>
            <TabsTrigger value="near-expiry">Near Expiry ({nearExpiry.length})</TabsTrigger>
            <TabsTrigger value="low-stock">Low Stock ({lowStock.length})</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="stock">
          <DataTable
            columns={[
              { header: "Product", cell: (b) => b.productId?.name ?? "-" },
              { header: "Pack", cell: (b) => b.productId?.packSize ?? "-" },
              { header: "Branch", cell: (b) => b.branchId?.name ?? "-" },
              { header: "Batch No", cell: (b) => b.batchNo },
              { header: "Expiry", cell: (b) => format(new Date(b.expiryDate), "dd-MMM-yyyy") },
              { header: "Qty on Hand", cell: (b) => b.quantityOnHand },
              { header: "Trade Price", cell: (b) => formatCurrency(b.tradePrice) },
              { header: "Retail Price", cell: (b) => formatCurrency(b.retailPrice) },
            ]}
            rows={batches}
            emptyMessage="No stock yet. Add opening stock to get started."
          />
        </TabsContent>
        <TabsContent value="near-expiry">
          <DataTable
            columns={[
              { header: "Product", cell: (b) => b.productId?.name ?? "-" },
              { header: "Branch", cell: (b) => b.branchId?.name ?? "-" },
              { header: "Batch No", cell: (b) => b.batchNo },
              {
                header: "Expiry",
                cell: (b) => {
                  const days = differenceInCalendarDays(new Date(b.expiryDate), new Date());
                  const variant = days < 30 ? "destructive" : days < 60 ? "secondary" : "outline";
                  return (
                    <span className="flex items-center gap-2">
                      {format(new Date(b.expiryDate), "dd-MMM-yyyy")}
                      <Badge variant={variant}>{days}d</Badge>
                    </span>
                  );
                },
              },
              { header: "Qty on Hand", cell: (b) => b.quantityOnHand },
            ]}
            rows={nearExpiry}
            emptyMessage="No batches nearing expiry."
          />
        </TabsContent>
        <TabsContent value="low-stock">
          <DataTable
            columns={[
              { header: "Product", cell: (l) => l.product.name },
              { header: "On Hand", cell: (l) => l.totalOnHand },
              { header: "Minimum Level", cell: (l) => l.product.minStockLevel },
            ]}
            rows={lowStock.map((l) => ({ ...l, _id: l.product._id }))}
            emptyMessage="No low-stock products."
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function OpeningStockDialog({ branches, products }: { branches: Branch[]; products: Product[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const form = useForm<OpeningStockFormInput, unknown, OpeningStockInput>({
    resolver: zodResolver(openingStockSchema),
    defaultValues: {
      branchId: "",
      productId: "",
      batchNo: "",
      expiryDate: "",
      costPrice: 0,
      tradePrice: 0,
      retailPrice: 0,
      quantity: 1,
    },
  });

  async function onSubmit(values: OpeningStockInput) {
    const res = await fetch("/api/stock/opening", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Failed to add opening stock");
      return;
    }
    toast.success("Opening stock added");
    setOpen(false);
    form.reset();
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>Add Opening Stock</DialogTrigger>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Opening Stock</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Branch</Label>
            <Select<string> onValueChange={(v) => v && form.setValue("branchId", v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select branch" />
              </SelectTrigger>
              <SelectContent>
                {branches.map((b) => (
                  <SelectItem key={b._id} value={b._id}>
                    {b.name} ({b.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Product</Label>
            <Select<string> onValueChange={(v) => v && form.setValue("productId", v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select product" />
              </SelectTrigger>
              <SelectContent>
                {products.map((p) => (
                  <SelectItem key={p._id} value={p._id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Batch No</Label>
            <Input {...form.register("batchNo")} />
          </div>
          <div className="space-y-2">
            <Label>Expiry Date</Label>
            <Input type="date" {...form.register("expiryDate")} />
          </div>
          <div className="space-y-2">
            <Label>Manufacture Date</Label>
            <Input type="date" {...form.register("manufactureDate")} />
          </div>
          <div className="space-y-2">
            <Label>Quantity</Label>
            <Input type="number" {...form.register("quantity")} />
          </div>
          <div className="space-y-2">
            <Label>Cost Price</Label>
            <Input type="number" step="0.01" {...form.register("costPrice")} />
          </div>
          <div className="space-y-2">
            <Label>Trade Price</Label>
            <Input type="number" step="0.01" {...form.register("tradePrice")} />
          </div>
          <div className="space-y-2">
            <Label>Retail Price</Label>
            <Input type="number" step="0.01" {...form.register("retailPrice")} />
          </div>
          <div className="space-y-2">
            <Label>Wholesale Price</Label>
            <Input type="number" step="0.01" {...form.register("wholesalePrice")} />
          </div>
          <DialogFooter className="sm:col-span-2">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              Save Opening Stock
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
