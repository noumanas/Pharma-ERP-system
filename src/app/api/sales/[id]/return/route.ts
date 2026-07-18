import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireRole, errorToResponse } from "@/lib/auth/rbac";
import { returnSalesInvoice } from "@/lib/services/sales.service";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    requireRole(session, ["COMPANY_ADMIN", "SALESMAN"]);
    await connectToDatabase();
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const reason = typeof body.reason === "string" && body.reason.length > 0 ? body.reason : "Not specified";
    const invoice = await returnSalesInvoice(session.user.organizationId, id, reason);
    return Response.json({ invoice });
  } catch (err) {
    return errorToResponse(err);
  }
}
