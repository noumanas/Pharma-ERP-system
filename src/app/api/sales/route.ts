import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, requireRole, errorToResponse } from "@/lib/auth/rbac";
import { SalesInvoice } from "@/models/SalesInvoice";
import { salesInvoiceSchema, draftSalesInvoiceSchema } from "@/lib/validation/sales.schema";
import { createSalesInvoice } from "@/lib/services/sales.service";

export async function GET(request: Request) {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const filter: Record<string, unknown> = { organizationId: session.user.organizationId };
    if (status) filter.status = status;
    if (session.user.role === "SALESMAN" && !session.user.isSuperAdmin) {
      filter.salesmanId = session.user.id;
    }

    const invoices = await SalesInvoice.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .populate("customerId", "shopName area")
      .populate("salesmanId", "name");
    return Response.json({ invoices });
  } catch (err) {
    return errorToResponse(err);
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    requireRole(session, ["COMPANY_ADMIN", "SALESMAN"]);
    await connectToDatabase();
    const body = await request.json();

    const status: "DRAFT" | "HELD" = body.status === "HELD" ? "HELD" : "DRAFT";
    const input =
      status === "DRAFT" && body.finalize
        ? salesInvoiceSchema.parse(body)
        : draftSalesInvoiceSchema.parse(body);

    const invoice = await createSalesInvoice(session.user.organizationId, session.user.id, input, status);
    return Response.json({ invoice }, { status: 201 });
  } catch (err) {
    return errorToResponse(err);
  }
}
