import { Schema, model, models, InferSchemaType, Types } from "mongoose";
import { PAYMENT_METHODS } from "@/lib/utils/constants";

const PaymentSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
    invoiceId: { type: Schema.Types.ObjectId, ref: "SalesInvoice", required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", required: true },
    amount: { type: Number, required: true, min: 0.01 },
    method: { type: String, enum: PAYMENT_METHODS, required: true },
    reference: { type: String, trim: true },
    notes: { type: String, trim: true },
    receivedAt: { type: Date, default: Date.now },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

export type PaymentDoc = InferSchemaType<typeof PaymentSchema> & { _id: Types.ObjectId };

export const Payment = models.Payment || model("Payment", PaymentSchema);
