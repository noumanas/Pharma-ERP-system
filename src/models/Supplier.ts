import { Schema, model, models, InferSchemaType, Types } from "mongoose";

const SupplierSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    code: { type: String, trim: true },
    name: { type: String, required: true, trim: true },
    contactPerson: { type: String, trim: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    cnic: { type: String, trim: true },
    ntnNo: { type: String, trim: true },
    paymentTerms: { type: String, trim: true },
    openingBalance: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type SupplierDoc = InferSchemaType<typeof SupplierSchema> & { _id: Types.ObjectId };

export const Supplier = models.Supplier || model("Supplier", SupplierSchema);
