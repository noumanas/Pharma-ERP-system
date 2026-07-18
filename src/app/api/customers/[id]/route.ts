import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, requireRole, errorToResponse } from "@/lib/auth/rbac";
import { Customer } from "@/models/Customer";
import { customerSchema } from "@/lib/validation/customer.schema";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();
    const { id } = await params;
    const customer = await Customer.findOne({ _id: id, organizationId: session.user.organizationId });
    if (!customer) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ customer });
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
    const input = customerSchema.partial().parse(body);
    const customer = await Customer.findOneAndUpdate(
      { _id: id, organizationId: session.user.organizationId },
      input,
      { returnDocument: "after" },
    );
    if (!customer) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ customer });
  } catch (err) {
    return errorToResponse(err);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    requireRole(session, ["COMPANY_ADMIN"]);
    await connectToDatabase();
    const { id } = await params;
    const customer = await Customer.findOneAndUpdate(
      { _id: id, organizationId: session.user.organizationId },
      { isActive: false },
      { returnDocument: "after" },
    );
    if (!customer) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ customer });
  } catch (err) {
    return errorToResponse(err);
  }
}
