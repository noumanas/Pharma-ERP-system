import { Schema, model, models, InferSchemaType, Types } from "mongoose";
import { BATCH_SOURCE_TYPES } from "@/lib/utils/constants";

const BatchSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    batchNo: { type: String, required: true, trim: true },
    manufactureDate: { type: Date },
    expiryDate: { type: Date, required: true },
    costPrice: { type: Number, required: true, min: 0 },
    tradePrice: { type: Number, required: true, min: 0 },
    retailPrice: { type: Number, required: true, min: 0 },
    wholesalePrice: { type: Number, min: 0 },
    quantityReceived: { type: Number, required: true, min: 0 },
    quantityOnHand: { type: Number, required: true, min: 0 },
    sourceType: { type: String, enum: BATCH_SOURCE_TYPES, required: true },
    sourceRefId: { type: Schema.Types.ObjectId },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

BatchSchema.index({ organizationId: 1, branchId: 1, productId: 1, expiryDate: 1 });
BatchSchema.index({ organizationId: 1, branchId: 1, expiryDate: 1 });

export type BatchDoc = InferSchemaType<typeof BatchSchema> & { _id: Types.ObjectId };

export const Batch = models.Batch || model("Batch", BatchSchema);
