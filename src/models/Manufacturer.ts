import { Schema, model, models, InferSchemaType, Types } from "mongoose";

const ManufacturerSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, trim: true, uppercase: true },
    contactPerson: { type: String, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type ManufacturerDoc = InferSchemaType<typeof ManufacturerSchema> & { _id: Types.ObjectId };

export const Manufacturer = models.Manufacturer || model("Manufacturer", ManufacturerSchema);
