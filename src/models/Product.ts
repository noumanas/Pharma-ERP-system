import { Schema, model, models, InferSchemaType, Types } from "mongoose";

const ProductSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    name: { type: String, required: true, trim: true },
    genericName: { type: String, trim: true },
    formulation: { type: String, trim: true },
    packSize: { type: String, trim: true },
    unit: { type: String, trim: true, default: "Unit" },
    manufacturerId: { type: Schema.Types.ObjectId, ref: "Manufacturer", required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category" },
    brandId: { type: Schema.Types.ObjectId, ref: "Brand" },
    barcode: { type: String, trim: true },
    sku: { type: String, trim: true },
    gstPercent: { type: Number, default: 0, min: 0 },
    minStockLevel: { type: Number, default: 0, min: 0 },
    defaultPurchasePrice: { type: Number, default: 0, min: 0 },
    defaultTradePrice: { type: Number, default: 0, min: 0 },
    defaultRetailPrice: { type: Number, default: 0, min: 0 },
    defaultWholesalePrice: { type: Number, default: 0, min: 0 },
    minimumPrice: { type: Number, default: 0, min: 0 },
    storageCondition: { type: String, trim: true },
    imageUrl: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

ProductSchema.index({ organizationId: 1, barcode: 1 }, { unique: true, sparse: true });
ProductSchema.index({ organizationId: 1, name: 1 });

export type ProductDoc = InferSchemaType<typeof ProductSchema> & { _id: Types.ObjectId };

export const Product = models.Product || model("Product", ProductSchema);
