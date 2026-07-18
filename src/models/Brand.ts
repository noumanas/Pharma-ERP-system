import { Schema, model, models, InferSchemaType, Types } from "mongoose";

const BrandSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    name: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type BrandDoc = InferSchemaType<typeof BrandSchema> & { _id: Types.ObjectId };

export const Brand = models.Brand || model("Brand", BrandSchema);
