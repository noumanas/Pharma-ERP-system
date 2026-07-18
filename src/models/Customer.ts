import { Schema, model, models, InferSchemaType, Types } from "mongoose";

const CustomerSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    code: { type: String, trim: true },
    shopName: { type: String, required: true, trim: true },
    ownerName: { type: String, trim: true },
    area: { type: String, trim: true, index: true },
    city: { type: String, trim: true },
    licenseNo: { type: String, trim: true },
    drugLicenseExpiry: { type: Date },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    creditLimit: { type: Number, default: 0, min: 0 },
    recoveryDays: { type: Number, default: 0, min: 0 },
    openingBalance: { type: Number, default: 0 },
    defaultSalesmanId: { type: Schema.Types.ObjectId, ref: "User" },
    gpsLat: { type: Number },
    gpsLng: { type: Number },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type CustomerDoc = InferSchemaType<typeof CustomerSchema> & { _id: Types.ObjectId };

export const Customer = models.Customer || model("Customer", CustomerSchema);
