"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { DataTable } from "@/components/shared/data-table";
import { supplierSchema, type SupplierInput, type SupplierFormInput } from "@/lib/validation/supplier.schema";
import { formatCurrency } from "@/lib/utils/money";

type Supplier = {
  _id: string;
  name: string;
  contactPerson?: string;
  phone?: string;
  ntnNo?: string;
  openingBalance: number;
};

export function SuppliersPageClient({
  initialSuppliers,
  canManage,
}: {
  initialSuppliers: Supplier[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const form = useForm<SupplierFormInput, unknown, SupplierInput>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      name: "",
      contactPerson: "",
      phone: "",
      address: "",
      cnic: "",
      ntnNo: "",
      paymentTerms: "",
      openingBalance: 0,
    },
  });

  async function onSubmit(values: SupplierInput) {
    const res = await fetch("/api/suppliers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Failed to create supplier");
      return;
    }
    toast.success("Supplier created");
    setOpen(false);
    form.reset();
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Suppliers</h1>
        {canManage && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>Add Supplier</DialogTrigger>
            <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add Supplier</DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Name" error={form.formState.errors.name?.message}>
                  <Input {...form.register("name")} />
                </Field>
                <Field label="Contact Person">
                  <Input {...form.register("contactPerson")} />
                </Field>
                <Field label="Phone">
                  <Input {...form.register("phone")} />
                </Field>
                <Field label="NTN">
                  <Input {...form.register("ntnNo")} />
                </Field>
                <Field label="CNIC">
                  <Input {...form.register("cnic")} />
                </Field>
                <Field label="Payment Terms">
                  <Input {...form.register("paymentTerms")} />
                </Field>
                <Field label="Opening Balance">
                  <Input type="number" step="0.01" {...form.register("openingBalance")} />
                </Field>
                <DialogFooter className="sm:col-span-2">
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    Save Supplier
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>
      <DataTable
        columns={[
          { header: "Name", cell: (s) => s.name },
          { header: "Contact Person", cell: (s) => s.contactPerson ?? "-" },
          { header: "Phone", cell: (s) => s.phone ?? "-" },
          { header: "NTN", cell: (s) => s.ntnNo ?? "-" },
          { header: "Opening Balance", cell: (s) => formatCurrency(s.openingBalance) },
        ]}
        rows={initialSuppliers}
        emptyMessage="No suppliers yet. Add your first supplier to get started."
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
