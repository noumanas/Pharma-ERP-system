import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { SalesInvoice } from "@/models/SalesInvoice";
import { SalesListClient } from "@/components/sales/sales-list-client";

export default async function SalesPage() {
  const session = await auth();
  await connectToDatabase();

  const filter: Record<string, unknown> = { organizationId: session!.user.organizationId };
  if (session!.user.role === "SALESMAN" && !session!.user.isSuperAdmin) {
    filter.salesmanId = session!.user.id;
  }

  const invoices = await SalesInvoice.find(filter)
    .sort({ createdAt: -1 })
    .limit(100)
    .populate("customerId", "shopName area")
    .populate("salesmanId", "name")
    .lean();

  return <SalesListClient invoices={JSON.parse(JSON.stringify(invoices))} />;
}
