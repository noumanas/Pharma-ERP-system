import { Schema, model, models, InferSchemaType } from "mongoose";

const OrganizationSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    legalName: { type: String, trim: true },
    logoUrl: { type: String, trim: true },
    ntn: { type: String, trim: true },
    strn: { type: String, trim: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    country: { type: String, trim: true, default: "Pakistan" },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    licenseNo: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type OrganizationDoc = InferSchemaType<typeof OrganizationSchema>;

export const Organization =
  models.Organization || model("Organization", OrganizationSchema);
