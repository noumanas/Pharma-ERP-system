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
import { customerSchema, type CustomerInput, type CustomerFormInput } from "@/lib/validation/customer.schema";
import { formatCurrency } from "@/lib/utils/money";

type Customer = {
  _id: string;
  shopName: string;
  ownerName?: string;
  area: string;
  city?: string;
  phone?: string;
  creditLimit: number;
  openingBalance: number;
};

export function CustomersPageClient({
  initialCustomers,
  canManage,
}: {
  initialCustomers: Customer[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const form = useForm<CustomerFormInput, unknown, CustomerInput>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      shopName: "",
      ownerName: "",
      area: "",
      city: "",
      phone: "",
      email: "",
      creditLimit: 0,
      recoveryDays: 0,
      openingBalance: 0,
    },
  });

  async function onSubmit(values: CustomerInput) {
    const res = await fetch("/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Failed to create customer");
      return;
    }
    toast.success("Customer created");
    setOpen(false);
    form.reset();
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Customers</h1>
        {canManage && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>Add Customer</DialogTrigger>
            <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add Customer</DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Shop Name" error={form.formState.errors.shopName?.message}>
                  <Input {...form.register("shopName")} />
                </Field>
                <Field label="Owner Name">
                  <Input {...form.register("ownerName")} />
                </Field>
                <Field label="Area" error={form.formState.errors.area?.message}>
                  <Input {...form.register("area")} />
                </Field>
                <Field label="City">
                  <Input {...form.register("city")} />
                </Field>
                <Field label="Phone">
                  <Input {...form.register("phone")} />
                </Field>
                <Field label="License No">
                  <Input {...form.register("licenseNo")} />
                </Field>
                <Field label="Credit Limit">
                  <Input type="number" step="0.01" {...form.register("creditLimit")} />
                </Field>
                <Field label="Recovery Days">
                  <Input type="number" {...form.register("recoveryDays")} />
                </Field>
                <Field label="Opening Balance">
                  <Input type="number" step="0.01" {...form.register("openingBalance")} />
                </Field>
                <DialogFooter className="sm:col-span-2">
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    Save Customer
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>
      <DataTable
        columns={[
          { header: "Shop Name", cell: (c) => c.shopName },
          { header: "Owner", cell: (c) => c.ownerName ?? "-" },
          { header: "Area", cell: (c) => c.area },
          { header: "City", cell: (c) => c.city ?? "-" },
          { header: "Phone", cell: (c) => c.phone ?? "-" },
          { header: "Credit Limit", cell: (c) => formatCurrency(c.creditLimit) },
        ]}
        rows={initialCustomers}
        emptyMessage="No customers yet. Add your first customer to get started."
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
