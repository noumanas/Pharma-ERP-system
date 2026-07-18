import { Schema, model, models, InferSchemaType, Types } from "mongoose";

const BranchSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true, uppercase: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    isWarehouse: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

BranchSchema.index({ organizationId: 1, code: 1 }, { unique: true });

export type BranchDoc = InferSchemaType<typeof BranchSchema> & { _id: Types.ObjectId };

export const Branch = models.Branch || model("Branch", BranchSchema);
