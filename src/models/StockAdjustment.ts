import { Schema, model, models, InferSchemaType, Types } from "mongoose";
import { STOCK_ADJUSTMENT_TYPES } from "@/lib/utils/constants";

const StockAdjustmentSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    batchId: { type: Schema.Types.ObjectId, ref: "Batch", required: true },
    type: { type: String, enum: STOCK_ADJUSTMENT_TYPES, required: true },
    quantity: { type: Number, required: true },
    reason: { type: String, trim: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

export type StockAdjustmentDoc = InferSchemaType<typeof StockAdjustmentSchema> & { _id: Types.ObjectId };

export const StockAdjustment =
  models.StockAdjustment || model("StockAdjustment", StockAdjustmentSchema);
