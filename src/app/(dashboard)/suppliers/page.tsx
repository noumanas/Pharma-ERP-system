import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { Supplier } from "@/models/Supplier";
import { SuppliersPageClient } from "@/components/suppliers/suppliers-page-client";

export default async function SuppliersPage() {
  const session = await auth();
  await connectToDatabase();
  const organizationId = session!.user.organizationId;

  const suppliers = await Supplier.find({ organizationId, isActive: true }).sort({ name: 1 }).lean();
  const canManage = ["COMPANY_ADMIN", "ACCOUNTANT"].includes(session!.user.role) || session!.user.isSuperAdmin;

  return (
    <SuppliersPageClient initialSuppliers={JSON.parse(JSON.stringify(suppliers))} canManage={canManage} />
  );
}
