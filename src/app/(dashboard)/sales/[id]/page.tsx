import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { SalesInvoice } from "@/models/SalesInvoice";
import { Organization } from "@/models/Organization";
import { listPaymentsForInvoice } from "@/lib/services/payment.service";
import { SalesInvoiceView } from "@/components/sales/sales-invoice-view";

export default async function SalesInvoiceViewPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const { id } = await params;
  await connectToDatabase();

  const [invoice, organization] = await Promise.all([
    SalesInvoice.findOne({ _id: id, organizationId: session!.user.organizationId })
      .populate("customerId", "shopName area phone")
      .populate("salesmanId", "name")
      .lean(),
    Organization.findById(session!.user.organizationId).select("name phone address").lean(),
  ]);

  if (!invoice) notFound();
  if (invoice.status === "DRAFT" || invoice.status === "HELD") {
    redirect(`/sales/${id}/edit`);
  }

  const payments = await listPaymentsForInvoice(session!.user.organizationId, id);

  return (
    <SalesInvoiceView
      invoice={JSON.parse(JSON.stringify(invoice))}
      organization={JSON.parse(JSON.stringify(organization))}
      payments={JSON.parse(JSON.stringify(payments))}
    />
  );
}
