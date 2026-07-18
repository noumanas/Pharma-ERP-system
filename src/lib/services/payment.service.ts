import mongoose from "mongoose";
import { SalesInvoice } from "@/models/SalesInvoice";
import { Payment } from "@/models/Payment";
import { round2 } from "@/lib/utils/money";
import type { RecordPaymentInput } from "@/lib/validation/payment.schema";

export async function recordPayment(
  organizationId: string,
  invoiceId: string,
  createdBy: string,
  input: RecordPaymentInput,
) {
  const session = await mongoose.startSession();
  try {
    let payment;
    await session.withTransaction(async () => {
      const invoice = await SalesInvoice.findOne({ _id: invoiceId, organizationId }).session(session);
      if (!invoice) throw new Error("Invoice not found");
      if (invoice.status !== "CONFIRMED" && invoice.status !== "PRINTED") {
        throw new Error("Payments can only be recorded against confirmed invoices");
      }
      if (input.amount > invoice.balanceAmount + 0.01) {
        throw new Error(`Amount exceeds outstanding balance of ${invoice.balanceAmount}`);
      }

      const [created] = await Payment.create(
        [
          {
            organizationId,
            invoiceId: invoice._id,
            customerId: invoice.customerId,
            amount: input.amount,
            method: input.method,
            reference: input.reference,
            notes: input.notes,
            createdBy,
          },
        ],
        { session },
      );

      invoice.amountReceived = round2(invoice.amountReceived + input.amount);
      invoice.balanceAmount = round2(invoice.balanceAmount - input.amount);
      await invoice.save({ session });

      payment = created;
    });
    return payment;
  } finally {
    await session.endSession();
  }
}

export async function listPaymentsForInvoice(organizationId: string, invoiceId: string) {
  return Payment.find({ organizationId, invoiceId }).sort({ receivedAt: -1 }).populate("createdBy", "name").lean();
}
