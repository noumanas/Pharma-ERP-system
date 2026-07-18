import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { Customer } from "@/models/Customer";
import { CustomersPageClient } from "@/components/customers/customers-page-client";

export default async function CustomersPage() {
  const session = await auth();
  await connectToDatabase();
  const organizationId = session!.user.organizationId;

  const customers = await Customer.find({ organizationId, isActive: true }).sort({ shopName: 1 }).lean();
  const canManage = ["COMPANY_ADMIN", "SALESMAN"].includes(session!.user.role) || session!.user.isSuperAdmin;

  return (
    <CustomersPageClient initialCustomers={JSON.parse(JSON.stringify(customers))} canManage={canManage} />
  );
}
