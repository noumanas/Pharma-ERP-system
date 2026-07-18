import mongoose from "mongoose";
import { Batch } from "@/models/Batch";
import { StockAdjustment } from "@/models/StockAdjustment";
import type { OpeningStockInput, StockAdjustmentInput } from "@/lib/validation/stock.schema";

export async function addOpeningStock(
  organizationId: string,
  createdBy: string,
  input: OpeningStockInput,
) {
  const session = await mongoose.startSession();
  try {
    let createdBatch;
    await session.withTransaction(async () => {
      const [batch] = await Batch.create(
        [
          {
            organizationId,
            branchId: input.branchId,
            productId: input.productId,
            batchNo: input.batchNo,
            manufactureDate: input.manufactureDate ? new Date(input.manufactureDate) : undefined,
            expiryDate: new Date(input.expiryDate),
            costPrice: input.costPrice,
            tradePrice: input.tradePrice,
            retailPrice: input.retailPrice,
            wholesalePrice: input.wholesalePrice,
            quantityReceived: input.quantity,
            quantityOnHand: input.quantity,
            sourceType: "OPENING_STOCK",
          },
        ],
        { session },
      );

      await StockAdjustment.create(
        [
          {
            organizationId,
            branchId: input.branchId,
            productId: input.productId,
            batchId: batch._id,
            type: "OPENING",
            quantity: input.quantity,
            reason: "Opening stock entry",
            createdBy,
          },
        ],
        { session },
      );

      createdBatch = batch;
    });
    return createdBatch;
  } finally {
    await session.endSession();
  }
}

export async function adjustStock(
  organizationId: string,
  createdBy: string,
  input: StockAdjustmentInput,
) {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const batch = await Batch.findOne({ _id: input.batchId, organizationId }).session(session);
      if (!batch) throw new Error("Batch not found");

      const delta = input.type === "ADJUSTMENT_IN" ? input.quantity : -input.quantity;
      const newQuantity = batch.quantityOnHand + delta;
      if (newQuantity < 0) throw new Error("Adjustment would result in negative stock");

      batch.quantityOnHand = newQuantity;
      await batch.save({ session });

      await StockAdjustment.create(
        [
          {
            organizationId,
            branchId: batch.branchId,
            productId: batch.productId,
            batchId: batch._id,
            type: input.type,
            quantity: input.quantity,
            reason: input.reason,
            createdBy,
          },
        ],
        { session },
      );
    });
  } finally {
    await session.endSession();
  }
}
