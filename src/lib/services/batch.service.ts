import { Batch } from "@/models/Batch";
import { Product } from "@/models/Product";
import { NEAR_EXPIRY_DAYS_THRESHOLD } from "@/lib/utils/constants";
import { Types } from "mongoose";

export async function suggestBatchesFEFO(
  organizationId: string,
  branchId: string,
  productId: string,
) {
  return Batch.find({
    organizationId,
    branchId,
    productId,
    quantityOnHand: { $gt: 0 },
    isActive: true,
  })
    .sort({ expiryDate: 1 })
    .lean();
}

export async function getNearExpiryBatches(organizationId: string, branchId?: string) {
  const thresholdDate = new Date();
  thresholdDate.setDate(thresholdDate.getDate() + NEAR_EXPIRY_DAYS_THRESHOLD);

  const filter: Record<string, unknown> = {
    organizationId,
    isActive: true,
    quantityOnHand: { $gt: 0 },
    expiryDate: { $lte: thresholdDate },
  };
  if (branchId) filter.branchId = branchId;

  return Batch.find(filter)
    .sort({ expiryDate: 1 })
    .populate("productId", "name genericName")
    .populate("branchId", "name code")
    .lean();
}

export async function getLowStockProducts(organizationId: string, branchId?: string) {
  const matchStage: Record<string, unknown> = {
    organizationId: new Types.ObjectId(organizationId),
    isActive: true,
  };
  if (branchId) matchStage.branchId = new Types.ObjectId(branchId);

  const stockByProduct = await Batch.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: "$productId",
        totalOnHand: { $sum: "$quantityOnHand" },
      },
    },
  ]);

  const stockMap = new Map(stockByProduct.map((s) => [s._id.toString(), s.totalOnHand]));

  const products = await Product.find({ organizationId, isActive: true }).lean();

  return products
    .map((p) => ({
      product: p,
      totalOnHand: stockMap.get(p._id.toString()) ?? 0,
    }))
    .filter((entry) => entry.totalOnHand < (entry.product.minStockLevel ?? 0));
}

export async function getStockByBatch(organizationId: string, branchId?: string) {
  const filter: Record<string, unknown> = { organizationId, isActive: true };
  if (branchId) filter.branchId = branchId;

  return Batch.find(filter)
    .sort({ expiryDate: 1 })
    .populate("productId", "name genericName packSize")
    .populate("branchId", "name code")
    .lean();
}
