import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { SalesInvoice } from "@/models/SalesInvoice";
import { Branch } from "@/models/Branch";
import { Customer } from "@/models/Customer";
import { Product } from "@/models/Product";
import { User } from "@/models/User";
import { SalesInvoiceForm } from "@/components/sales/sales-invoice-form";

export default async function EditSalesInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const { id } = await params;
  await connectToDatabase();
  const organizationId = session!.user.organizationId;

  const invoice = await SalesInvoice.findOne({ _id: id, organizationId })
    .populate("customerId", "shopName area")
    .populate("salesmanId", "name")
    .lean();

  if (!invoice) notFound();
  if (invoice.status !== "DRAFT" && invoice.status !== "HELD") {
    redirect(`/sales/${id}`);
  }

  const [branches, customers, salesmen, products] = await Promise.all([
    Branch.find({ organizationId, isActive: true }).sort({ name: 1 }).lean(),
    Customer.find({ organizationId, isActive: true }).sort({ shopName: 1 }).lean(),
    User.find({ organizationId, role: { $in: ["SALESMAN", "COMPANY_ADMIN", "SUPER_ADMIN"] }, isActive: true })
      .sort({ name: 1 })
      .lean(),
    Product.find({ organizationId, isActive: true })
      .select("name barcode packSize gstPercent")
      .sort({ name: 1 })
      .lean(),
  ]);

  const branchId = invoice.branchId?.toString() ?? session!.user.branchId ?? branches[0]?._id?.toString();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Edit Sales Invoice</h1>
      <SalesInvoiceForm
        branchId={branchId!.toString()}
        currentUserId={session!.user.id}
        customers={JSON.parse(JSON.stringify(customers))}
        salesmen={JSON.parse(JSON.stringify(salesmen))}
        products={JSON.parse(JSON.stringify(products))}
        existingInvoice={JSON.parse(JSON.stringify(invoice))}
      />
    </div>
  );
}
