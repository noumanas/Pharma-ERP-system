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
import { branchSchema, type BranchInput, type BranchFormInput } from "@/lib/validation/branch.schema";

type Branch = { _id: string; name: string; code: string; city?: string; isWarehouse: boolean };

export function BranchesPageClient({ initialBranches }: { initialBranches: Branch[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const form = useForm<BranchFormInput, unknown, BranchInput>({
    resolver: zodResolver(branchSchema),
    defaultValues: { name: "", code: "", address: "", city: "", isWarehouse: false },
  });

  async function onSubmit(values: BranchInput) {
    const res = await fetch("/api/branches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Failed to create branch");
      return;
    }
    toast.success("Branch created");
    setOpen(false);
    form.reset();
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button />}>Add Branch</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Branch</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input {...form.register("name")} />
              </div>
              <div className="space-y-2">
                <Label>Code</Label>
                <Input {...form.register("code")} placeholder="e.g. MAIN" />
              </div>
              <div className="space-y-2">
                <Label>City</Label>
                <Input {...form.register("city")} />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" {...form.register("isWarehouse")} />
                Is Warehouse
              </label>
              <DialogFooter>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  Save Branch
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <DataTable
        columns={[
          { header: "Name", cell: (b) => b.name },
          { header: "Code", cell: (b) => b.code },
          { header: "City", cell: (b) => b.city ?? "-" },
          { header: "Warehouse", cell: (b) => (b.isWarehouse ? "Yes" : "No") },
        ]}
        rows={initialBranches}
        emptyMessage="No branches yet."
      />
    </div>
  );
}
