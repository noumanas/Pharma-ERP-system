import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, requireRole, errorToResponse } from "@/lib/auth/rbac";
import { SalesInvoice } from "@/models/SalesInvoice";
import { draftSalesInvoiceSchema } from "@/lib/validation/sales.schema";
import { updateDraftSalesInvoice } from "@/lib/services/sales.service";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();
    const { id } = await params;
    const invoice = await SalesInvoice.findOne({ _id: id, organizationId: session.user.organizationId })
      .populate("customerId", "shopName area phone creditLimit")
      .populate("salesmanId", "name")
      .populate("branchId", "name code");
    if (!invoice) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ invoice });
  } catch (err) {
    return errorToResponse(err);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    requireRole(session, ["COMPANY_ADMIN", "SALESMAN"]);
    await connectToDatabase();
    const { id } = await params;
    const body = await request.json();
    const input = draftSalesInvoiceSchema.parse(body);
    const invoice = await updateDraftSalesInvoice(session.user.organizationId, id, input);
    return Response.json({ invoice });
  } catch (err) {
    return errorToResponse(err);
  }
}
