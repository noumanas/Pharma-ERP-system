import { Schema, model, models, InferSchemaType, Types } from "mongoose";
import { SALES_INVOICE_STATUSES } from "@/lib/utils/constants";

const SalesInvoiceItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    batchId: { type: Schema.Types.ObjectId, ref: "Batch", required: true },
    barcode: { type: String, trim: true },
    productName: { type: String, required: true },
    batchNo: { type: String, required: true },
    expiryDate: { type: Date, required: true },
    pack: { type: String },
    qty: { type: Number, required: true, min: 1 },
    bonusQty: { type: Number, default: 0, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 100 },
    discountAmount: { type: Number, default: 0, min: 0 },
    tradePrice: { type: Number, required: true, min: 0 },
    retailPrice: { type: Number, required: true, min: 0 },
    netPrice: { type: Number, required: true, min: 0 },
    gstPercent: { type: Number, default: 0, min: 0 },
    gstAmount: { type: Number, default: 0, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
    returnedQty: { type: Number, default: 0, min: 0 },
  },
  { _id: false },
);

const SalesInvoiceSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    branchId: { type: Schema.Types.ObjectId, ref: "Branch", required: true },
    invoiceNo: { type: String, required: true },
    invoiceDate: { type: Date, default: Date.now },
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", required: true },
    salesmanId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    area: { type: String, trim: true },
    remarks: { type: String, trim: true },
    status: { type: String, enum: SALES_INVOICE_STATUSES, default: "DRAFT" },
    items: { type: [SalesInvoiceItemSchema], default: [] },
    grossAmount: { type: Number, default: 0 },
    totalDiscount: { type: Number, default: 0 },
    totalGst: { type: Number, default: 0 },
    netTotal: { type: Number, default: 0 },
    cashAmount: { type: Number, default: 0 },
    creditAmount: { type: Number, default: 0 },
    amountReceived: { type: Number, default: 0 },
    balanceAmount: { type: Number, default: 0 },
    stockApplied: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

SalesInvoiceSchema.index({ organizationId: 1, branchId: 1, invoiceNo: 1 }, { unique: true });
SalesInvoiceSchema.index({ organizationId: 1, status: 1, invoiceDate: -1 });

export type SalesInvoiceDoc = InferSchemaType<typeof SalesInvoiceSchema> & { _id: Types.ObjectId };

export const SalesInvoice = models.SalesInvoice || model("SalesInvoice", SalesInvoiceSchema);
