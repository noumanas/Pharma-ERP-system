import { Product } from "@/models/Product";

export async function findProductByBarcode(organizationId: string, barcode: string) {
  return Product.findOne({ organizationId, barcode, isActive: true })
    .populate("manufacturerId", "name")
    .lean();
}

export async function searchProducts(organizationId: string, query: string) {
  return Product.find({
    organizationId,
    isActive: true,
    $or: [
      { name: { $regex: query, $options: "i" } },
      { genericName: { $regex: query, $options: "i" } },
      { barcode: { $regex: query, $options: "i" } },
      { sku: { $regex: query, $options: "i" } },
    ],
  })
    .limit(20)
    .populate("manufacturerId", "name")
    .lean();
}
