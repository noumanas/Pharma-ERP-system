import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { Product } from "@/models/Product";
import { Manufacturer } from "@/models/Manufacturer";
import { ProductsPageClient } from "@/components/products/products-page-client";

export default async function ProductsPage() {
  const session = await auth();
  await connectToDatabase();
  const organizationId = session!.user.organizationId;

  const [products, manufacturers] = await Promise.all([
    Product.find({ organizationId, isActive: true })
      .sort({ name: 1 })
      .populate("manufacturerId", "name")
      .lean(),
    Manufacturer.find({ organizationId, isActive: true }).sort({ name: 1 }).lean(),
  ]);

  const canManage = session!.user.role === "COMPANY_ADMIN" || session!.user.isSuperAdmin;

  return (
    <ProductsPageClient
      initialProducts={JSON.parse(JSON.stringify(products))}
      manufacturers={JSON.parse(JSON.stringify(manufacturers))}
      canManage={canManage}
    />
  );
}
