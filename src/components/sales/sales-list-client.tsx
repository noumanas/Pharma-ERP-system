"use client";

import Link from "next/link";
import { useState } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/shared/data-table";
import { formatCurrency } from "@/lib/utils/money";

type InvoiceRow = {
  _id: string;
  invoiceNo: string;
  invoiceDate: string;
  status: string;
  netTotal: number;
  balanceAmount: number;
  customerId?: { shopName: string; area: string } | string;
  salesmanId?: { name: string } | string;
};

const STATUS_TABS = [
  { value: "ALL", label: "All" },
  { value: "DRAFT", label: "Draft" },
  { value: "HELD", label: "Held" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "PRINTED", label: "Printed" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "RETURNED", label: "Returned" },
];

export function SalesListClient({ invoices }: { invoices: InvoiceRow[] }) {
  const [tab, setTab] = useState("ALL");
  const filtered = tab === "ALL" ? invoices : invoices.filter((i) => i.status === tab);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Sales</h1>
        <Button nativeButton={false} render={<Link href="/sales/new" />}>
          New Invoice
        </Button>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <div className="overflow-x-auto">
          <TabsList>
            {STATUS_TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value}>
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value={tab}>
          <DataTable
            columns={[
              { header: "Invoice No", cell: (i) => i.invoiceNo },
              { header: "Date", cell: (i) => format(new Date(i.invoiceDate), "dd-MMM-yyyy") },
              {
                header: "Customer",
                cell: (i) => (typeof i.customerId === "object" ? i.customerId.shopName : "-"),
              },
              {
                header: "Salesman",
                cell: (i) => (typeof i.salesmanId === "object" ? i.salesmanId.name : "-"),
              },
              { header: "Net Total", cell: (i) => formatCurrency(i.netTotal) },
              { header: "Balance", cell: (i) => formatCurrency(i.balanceAmount) },
              { header: "Status", cell: (i) => <Badge variant="outline">{i.status}</Badge> },
              {
                header: "",
                cell: (i) => (
                  <Link
                    href={i.status === "DRAFT" || i.status === "HELD" ? `/sales/${i._id}/edit` : `/sales/${i._id}`}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    {i.status === "DRAFT" || i.status === "HELD" ? "Resume" : "View"}
                  </Link>
                ),
              },
            ]}
            rows={filtered}
            emptyMessage="No invoices in this status."
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
