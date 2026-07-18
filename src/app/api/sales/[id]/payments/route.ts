import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, requireRole, errorToResponse } from "@/lib/auth/rbac";
import { recordPaymentSchema } from "@/lib/validation/payment.schema";
import { recordPayment, listPaymentsForInvoice } from "@/lib/services/payment.service";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();
    const { id } = await params;
    const payments = await listPaymentsForInvoice(session.user.organizationId, id);
    return Response.json({ payments });
  } catch (err) {
    return errorToResponse(err);
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    requireRole(session, ["COMPANY_ADMIN", "SALESMAN", "ACCOUNTANT"]);
    await connectToDatabase();
    const { id } = await params;
    const body = await request.json();
    const input = recordPaymentSchema.parse(body);
    const payment = await recordPayment(session.user.organizationId, id, session.user.id, input);
    return Response.json({ payment }, { status: 201 });
  } catch (err) {
    return errorToResponse(err);
  }
}
