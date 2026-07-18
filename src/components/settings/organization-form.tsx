"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

type Organization = {
  name: string;
  legalName?: string;
  ntn?: string;
  strn?: string;
  address?: string;
  city?: string;
  phone?: string;
  email?: string;
};

export function OrganizationForm({ organization }: { organization: Organization }) {
  const router = useRouter();
  const form = useForm<Organization>({ defaultValues: organization });

  async function onSubmit(values: Organization) {
    const res = await fetch("/api/organizations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      toast.error("Failed to update organization");
      return;
    }
    toast.success("Organization updated");
    router.refresh();
  }

  return (
    <Card className="max-w-2xl">
      <CardContent className="pt-6">
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Company Name</Label>
            <Input {...form.register("name")} />
          </div>
          <div className="space-y-2">
            <Label>Legal Name</Label>
            <Input {...form.register("legalName")} />
          </div>
          <div className="space-y-2">
            <Label>NTN</Label>
            <Input {...form.register("ntn")} />
          </div>
          <div className="space-y-2">
            <Label>STRN</Label>
            <Input {...form.register("strn")} />
          </div>
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input {...form.register("phone")} />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input {...form.register("email")} />
          </div>
          <div className="sm:col-span-2 space-y-2">
            <Label>Address</Label>
            <Input {...form.register("address")} />
          </div>
          <div className="space-y-2">
            <Label>City</Label>
            <Input {...form.register("city")} />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              Save
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
