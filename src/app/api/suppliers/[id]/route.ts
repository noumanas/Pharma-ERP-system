import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, requireRole, errorToResponse } from "@/lib/auth/rbac";
import { Supplier } from "@/models/Supplier";
import { supplierSchema } from "@/lib/validation/supplier.schema";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();
    const { id } = await params;
    const supplier = await Supplier.findOne({ _id: id, organizationId: session.user.organizationId });
    if (!supplier) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ supplier });
  } catch (err) {
    return errorToResponse(err);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    requireRole(session, ["COMPANY_ADMIN", "ACCOUNTANT"]);
    await connectToDatabase();
    const { id } = await params;
    const body = await request.json();
    const input = supplierSchema.partial().parse(body);
    const supplier = await Supplier.findOneAndUpdate(
      { _id: id, organizationId: session.user.organizationId },
      input,
      { returnDocument: "after" },
    );
    if (!supplier) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ supplier });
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
    const supplier = await Supplier.findOneAndUpdate(
      { _id: id, organizationId: session.user.organizationId },
      { isActive: false },
      { returnDocument: "after" },
    );
    if (!supplier) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ supplier });
  } catch (err) {
    return errorToResponse(err);
  }
}
