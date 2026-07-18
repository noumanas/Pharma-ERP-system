import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { Branch } from "@/models/Branch";
import { Product } from "@/models/Product";
import { getStockByBatch, getNearExpiryBatches, getLowStockProducts } from "@/lib/services/batch.service";
import { InventoryPageClient } from "@/components/inventory/inventory-page-client";

export default async function InventoryPage() {
  const session = await auth();
  await connectToDatabase();
  const organizationId = session!.user.organizationId;

  const [batches, nearExpiry, lowStock, branches, products] = await Promise.all([
    getStockByBatch(organizationId),
    getNearExpiryBatches(organizationId),
    getLowStockProducts(organizationId),
    Branch.find({ organizationId, isActive: true }).sort({ name: 1 }).lean(),
    Product.find({ organizationId, isActive: true }).sort({ name: 1 }).lean(),
  ]);

  const canManageStock = ["COMPANY_ADMIN", "WAREHOUSE"].includes(session!.user.role) || session!.user.isSuperAdmin;

  return (
    <InventoryPageClient
      batches={JSON.parse(JSON.stringify(batches))}
      nearExpiry={JSON.parse(JSON.stringify(nearExpiry))}
      lowStock={JSON.parse(JSON.stringify(lowStock))}
      branches={JSON.parse(JSON.stringify(branches))}
      products={JSON.parse(JSON.stringify(products))}
      canManageStock={canManageStock}
    />
  );
}
