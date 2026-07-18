import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { Branch } from "@/models/Branch";
import { Customer } from "@/models/Customer";
import { Product } from "@/models/Product";
import { User } from "@/models/User";
import { SalesInvoiceForm } from "@/components/sales/sales-invoice-form";

export default async function NewSalesInvoicePage() {
  const session = await auth();
  if (!["COMPANY_ADMIN", "SALESMAN"].includes(session!.user.role) && !session!.user.isSuperAdmin) {
    redirect("/sales");
  }

  await connectToDatabase();
  const organizationId = session!.user.organizationId;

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

  const branchId = session!.user.branchId ?? branches[0]?._id?.toString();

  if (!branchId) {
    return (
      <div className="rounded-md border p-6 text-muted-foreground">
        No branch found. Ask an admin to create a branch under Settings first.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">New Sales Invoice</h1>
      <SalesInvoiceForm
        branchId={branchId.toString()}
        currentUserId={session!.user.id}
        customers={JSON.parse(JSON.stringify(customers))}
        salesmen={JSON.parse(JSON.stringify(salesmen))}
        products={JSON.parse(JSON.stringify(products))}
      />
    </div>
  );
}
