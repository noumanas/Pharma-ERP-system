"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DataTable } from "@/components/shared/data-table";
import { productSchema, type ProductInput, type ProductFormInput } from "@/lib/validation/product.schema";
import { manufacturerSchema, type ManufacturerInput } from "@/lib/validation/manufacturer.schema";
import { formatCurrency } from "@/lib/utils/money";

type Manufacturer = { _id: string; name: string; code?: string; phone?: string };
type Product = {
  _id: string;
  name: string;
  genericName?: string;
  packSize?: string;
  barcode?: string;
  manufacturerId?: { _id: string; name: string } | string;
  gstPercent: number;
  minStockLevel: number;
  defaultTradePrice: number;
  defaultRetailPrice: number;
};

export function ProductsPageClient({
  initialProducts,
  manufacturers,
  canManage,
}: {
  initialProducts: Product[];
  manufacturers: Manufacturer[];
  canManage: boolean;
}) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Products</h1>
      <Tabs defaultValue="products">
        <TabsList>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="manufacturers">Manufacturers</TabsTrigger>
        </TabsList>
        <TabsContent value="products" className="space-y-4">
          <ProductsTab products={initialProducts} manufacturers={manufacturers} canManage={canManage} />
        </TabsContent>
        <TabsContent value="manufacturers" className="space-y-4">
          <ManufacturersTab manufacturers={manufacturers} canManage={canManage} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ProductsTab({
  products,
  manufacturers,
  canManage,
}: {
  products: Product[];
  manufacturers: Manufacturer[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const form = useForm<ProductFormInput, unknown, ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      genericName: "",
      packSize: "",
      unit: "Unit",
      manufacturerId: "",
      barcode: "",
      gstPercent: 0,
      minStockLevel: 0,
      defaultPurchasePrice: 0,
      defaultTradePrice: 0,
      defaultRetailPrice: 0,
      defaultWholesalePrice: 0,
      minimumPrice: 0,
    },
  });

  async function onSubmit(values: ProductInput) {
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Failed to create product");
      return;
    }
    toast.success("Product created");
    setOpen(false);
    form.reset();
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {canManage && (
        <div className="flex justify-end">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>Add Product</DialogTrigger>
            <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add Product</DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Name" error={form.formState.errors.name?.message}>
                  <Input {...form.register("name")} />
                </Field>
                <Field label="Generic Name">
                  <Input {...form.register("genericName")} />
                </Field>
                <Field label="Pack Size">
                  <Input {...form.register("packSize")} placeholder="e.g. 10x10" />
                </Field>
                <Field label="Barcode">
                  <Input {...form.register("barcode")} />
                </Field>
                <Field label="Manufacturer" error={form.formState.errors.manufacturerId?.message}>
                  <Select<string> onValueChange={(v) => v && form.setValue("manufacturerId", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select manufacturer" />
                    </SelectTrigger>
                    <SelectContent>
                      {manufacturers.map((m) => (
                        <SelectItem key={m._id} value={m._id}>
                          {m.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="GST %">
                  <Input type="number" step="0.01" {...form.register("gstPercent")} />
                </Field>
                <Field label="Minimum Stock Level">
                  <Input type="number" {...form.register("minStockLevel")} />
                </Field>
                <Field label="Purchase Price">
                  <Input type="number" step="0.01" {...form.register("defaultPurchasePrice")} />
                </Field>
                <Field label="Trade Price">
                  <Input type="number" step="0.01" {...form.register("defaultTradePrice")} />
                </Field>
                <Field label="Retail Price">
                  <Input type="number" step="0.01" {...form.register("defaultRetailPrice")} />
                </Field>
                <Field label="Wholesale Price">
                  <Input type="number" step="0.01" {...form.register("defaultWholesalePrice")} />
                </Field>
                <Field label="Minimum Price">
                  <Input type="number" step="0.01" {...form.register("minimumPrice")} />
                </Field>
                <DialogFooter className="sm:col-span-2">
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    Save Product
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      )}
      <DataTable
        columns={[
          { header: "Name", cell: (p) => p.name },
          { header: "Generic", cell: (p) => p.genericName ?? "-" },
          { header: "Pack", cell: (p) => p.packSize ?? "-" },
          {
            header: "Manufacturer",
            cell: (p) => (typeof p.manufacturerId === "object" ? p.manufacturerId?.name : "-"),
          },
          { header: "GST %", cell: (p) => p.gstPercent },
          { header: "Trade Price", cell: (p) => formatCurrency(p.defaultTradePrice) },
          { header: "Retail Price", cell: (p) => formatCurrency(p.defaultRetailPrice) },
        ]}
        rows={products}
        emptyMessage="No products yet. Add your first product to get started."
      />
    </div>
  );
}

function ManufacturersTab({
  manufacturers,
  canManage,
}: {
  manufacturers: Manufacturer[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const form = useForm<ManufacturerInput>({
    resolver: zodResolver(manufacturerSchema),
    defaultValues: { name: "", code: "", contactPerson: "", phone: "", email: "", address: "" },
  });

  async function onSubmit(values: ManufacturerInput) {
    const res = await fetch("/api/manufacturers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Failed to create manufacturer");
      return;
    }
    toast.success("Manufacturer created");
    setOpen(false);
    form.reset();
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {canManage && (
        <div className="flex justify-end">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>Add Manufacturer</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Manufacturer</DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <Field label="Name" error={form.formState.errors.name?.message}>
                  <Input {...form.register("name")} placeholder="e.g. GSK" />
                </Field>
                <Field label="Code">
                  <Input {...form.register("code")} />
                </Field>
                <Field label="Phone">
                  <Input {...form.register("phone")} />
                </Field>
                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    Save Manufacturer
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      )}
      <DataTable
        columns={[
          { header: "Name", cell: (m) => m.name },
          { header: "Code", cell: (m) => m.code ?? "-" },
          { header: "Phone", cell: (m) => m.phone ?? "-" },
        ]}
        rows={manufacturers}
        emptyMessage="No manufacturers yet."
      />
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
