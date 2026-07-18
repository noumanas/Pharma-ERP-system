import mongoose from "mongoose";
import { SalesInvoice } from "@/models/SalesInvoice";
import { Batch } from "@/models/Batch";
import { Product } from "@/models/Product";
import { Branch } from "@/models/Branch";
import { getNextSequence } from "@/models/Counter";
import { formatInvoiceNumber } from "@/lib/utils/invoice-number";
import { round2 } from "@/lib/utils/money";
import type { SalesInvoiceInput, DraftSalesInvoiceInput } from "@/lib/validation/sales.schema";

type RawLineInput = {
  productId?: string;
  batchId?: string;
  qty?: number;
  bonusQty?: number;
  discountPercent?: number;
};

async function resolveLineItem(organizationId: string, raw: RawLineInput) {
  if (!raw.productId || !raw.batchId || !raw.qty) {
    throw new Error("Incomplete line item");
  }

  const [product, batch] = await Promise.all([
    Product.findOne({ _id: raw.productId, organizationId }).lean(),
    Batch.findOne({ _id: raw.batchId, organizationId }).lean(),
  ]);
  if (!product) throw new Error("Product not found");
  if (!batch) throw new Error("Batch not found");

  const qty = raw.qty;
  const bonusQty = raw.bonusQty ?? 0;
  const discountPercent = raw.discountPercent ?? 0;
  const tradePrice = batch.tradePrice;
  const gstPercent = product.gstPercent ?? 0;

  const lineGross = round2(tradePrice * qty);
  const discountAmount = round2((lineGross * discountPercent) / 100);
  const taxable = round2(lineGross - discountAmount);
  const netPrice = round2(taxable / qty);
  const gstAmount = round2((taxable * gstPercent) / 100);
  const lineTotal = round2(taxable + gstAmount);

  return {
    productId: product._id,
    batchId: batch._id,
    barcode: product.barcode,
    productName: product.name,
    batchNo: batch.batchNo,
    expiryDate: batch.expiryDate,
    pack: product.packSize,
    qty,
    bonusQty,
    discountPercent,
    discountAmount,
    tradePrice,
    retailPrice: batch.retailPrice,
    netPrice,
    gstPercent,
    gstAmount,
    lineTotal,
    returnedQty: 0,
  };
}

function computeTotals(items: Array<{ tradePrice: number; qty: number; discountAmount: number; gstAmount: number; lineTotal: number }>) {
  const grossAmount = round2(items.reduce((sum, i) => sum + i.tradePrice * i.qty, 0));
  const totalDiscount = round2(items.reduce((sum, i) => sum + i.discountAmount, 0));
  const totalGst = round2(items.reduce((sum, i) => sum + i.gstAmount, 0));
  const netTotal = round2(items.reduce((sum, i) => sum + i.lineTotal, 0));
  return { grossAmount, totalDiscount, totalGst, netTotal };
}

export async function createSalesInvoice(
  organizationId: string,
  createdBy: string,
  input: SalesInvoiceInput | DraftSalesInvoiceInput,
  status: "DRAFT" | "HELD" = "DRAFT",
) {
  const branch = await Branch.findOne({ _id: input.branchId, organizationId }).lean();
  if (!branch) throw new Error("Branch not found");

  const resolvedItems = await Promise.all(
    (input.items ?? [])
      .filter((i) => i.productId && i.batchId && i.qty)
      .map((i) => resolveLineItem(organizationId, i)),
  );

  const items = resolvedItems;
  const totals = computeTotals(items);
  const balanceAmount = round2(totals.netTotal - input.cashAmount - input.creditAmount);

  const sequenceValue = await getNextSequence(organizationId, input.branchId, "SALES_INVOICE");
  const invoiceNo = formatInvoiceNumber(branch.code, sequenceValue);

  const invoice = await SalesInvoice.create({
    organizationId,
    branchId: input.branchId,
    invoiceNo,
    customerId: input.customerId || undefined,
    salesmanId: input.salesmanId,
    area: input.area,
    remarks: input.remarks,
    status,
    items,
    ...totals,
    cashAmount: input.cashAmount,
    creditAmount: input.creditAmount,
    balanceAmount,
    stockApplied: false,
    createdBy,
  });

  return invoice;
}

export async function confirmSalesInvoice(organizationId: string, invoiceId: string) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const invoice = await SalesInvoice.findOne({ _id: invoiceId, organizationId }).session(session);
      if (!invoice) throw new Error("Invoice not found");
      if (invoice.status === "CONFIRMED" || invoice.status === "PRINTED") {
        result = invoice;
        return;
      }
      if (invoice.items.length === 0) throw new Error("Cannot confirm an invoice with no items");

      for (const item of invoice.items) {
        const requiredQty = item.qty + item.bonusQty;
        const batch = await Batch.findOne({ _id: item.batchId, organizationId }).session(session);
        if (!batch) throw new Error(`Batch not found for ${item.productName}`);
        if (batch.quantityOnHand < requiredQty) {
          throw new Error(`Insufficient stock for ${item.productName} (batch ${item.batchNo})`);
        }
        batch.quantityOnHand -= requiredQty;
        await batch.save({ session });
      }

      invoice.status = "CONFIRMED";
      invoice.stockApplied = true;
      await invoice.save({ session });
      result = invoice;
    });
    return result;
  } finally {
    await session.endSession();
  }
}

export async function cancelSalesInvoice(organizationId: string, invoiceId: string) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const invoice = await SalesInvoice.findOne({ _id: invoiceId, organizationId }).session(session);
      if (!invoice) throw new Error("Invoice not found");
      if (invoice.status === "CANCELLED" || invoice.status === "RETURNED") {
        result = invoice;
        return;
      }

      if (invoice.stockApplied) {
        for (const item of invoice.items) {
          const requiredQty = item.qty + item.bonusQty;
          const batch = await Batch.findOne({ _id: item.batchId, organizationId }).session(session);
          if (batch) {
            batch.quantityOnHand += requiredQty;
            await batch.save({ session });
          }
        }
      }

      invoice.status = "CANCELLED";
      invoice.stockApplied = false;
      await invoice.save({ session });
      result = invoice;
    });
    return result;
  } finally {
    await session.endSession();
  }
}

export async function holdSalesInvoice(organizationId: string, invoiceId: string) {
  const invoice = await SalesInvoice.findOne({ _id: invoiceId, organizationId });
  if (!invoice) throw new Error("Invoice not found");
  if (invoice.status !== "DRAFT") throw new Error("Only draft invoices can be held");
  invoice.status = "HELD";
  await invoice.save();
  return invoice;
}

export async function returnSalesInvoice(organizationId: string, invoiceId: string, reason: string) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const invoice = await SalesInvoice.findOne({ _id: invoiceId, organizationId }).session(session);
      if (!invoice) throw new Error("Invoice not found");
      if (invoice.status !== "CONFIRMED" && invoice.status !== "PRINTED") {
        throw new Error("Only confirmed invoices can be returned");
      }

      for (const item of invoice.items) {
        const requiredQty = item.qty + item.bonusQty;
        const batch = await Batch.findOne({ _id: item.batchId, organizationId }).session(session);
        if (batch) {
          batch.quantityOnHand += requiredQty;
          await batch.save({ session });
        }
        item.returnedQty = item.qty;
      }

      invoice.status = "RETURNED";
      invoice.stockApplied = false;
      invoice.remarks = [invoice.remarks, `Returned: ${reason}`].filter(Boolean).join(" | ");
      await invoice.save({ session });
      result = invoice;
    });
    return result;
  } finally {
    await session.endSession();
  }
}

export async function markInvoicePrinted(organizationId: string, invoiceId: string) {
  const invoice = await SalesInvoice.findOne({ _id: invoiceId, organizationId });
  if (!invoice) throw new Error("Invoice not found");
  if (invoice.status !== "CONFIRMED") throw new Error("Only confirmed invoices can be printed");
  invoice.status = "PRINTED";
  await invoice.save();
  return invoice;
}

export async function updateDraftSalesInvoice(
  organizationId: string,
  invoiceId: string,
  input: DraftSalesInvoiceInput,
) {
  const invoice = await SalesInvoice.findOne({ _id: invoiceId, organizationId });
  if (!invoice) throw new Error("Invoice not found");
  if (invoice.status !== "DRAFT" && invoice.status !== "HELD") {
    throw new Error("Only draft or held invoices can be edited");
  }

  const resolvedItems = await Promise.all(
    (input.items ?? [])
      .filter((i) => i.productId && i.batchId && i.qty)
      .map((i) => resolveLineItem(organizationId, i)),
  );
  const items = resolvedItems;
  const totals = computeTotals(items);
  const balanceAmount = round2(totals.netTotal - input.cashAmount - input.creditAmount);

  invoice.customerId = input.customerId ? new mongoose.Types.ObjectId(input.customerId) : invoice.customerId;
  invoice.salesmanId = new mongoose.Types.ObjectId(input.salesmanId);
  invoice.area = input.area;
  invoice.remarks = input.remarks;
  invoice.items = items as typeof invoice.items;
  invoice.grossAmount = totals.grossAmount;
  invoice.totalDiscount = totals.totalDiscount;
  invoice.totalGst = totals.totalGst;
  invoice.netTotal = totals.netTotal;
  invoice.cashAmount = input.cashAmount;
  invoice.creditAmount = input.creditAmount;
  invoice.balanceAmount = balanceAmount;

  await invoice.save();
  return invoice;
}
