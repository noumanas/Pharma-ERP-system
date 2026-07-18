import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireRole, errorToResponse } from "@/lib/auth/rbac";
import { confirmSalesInvoice } from "@/lib/services/sales.service";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    requireRole(session, ["COMPANY_ADMIN", "SALESMAN"]);
    await connectToDatabase();
    const { id } = await params;
    const invoice = await confirmSalesInvoice(session.user.organizationId, id);
    return Response.json({ invoice });
  } catch (err) {
    return errorToResponse(err);
  }
}
