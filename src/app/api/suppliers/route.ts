import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, requireRole, errorToResponse } from "@/lib/auth/rbac";
import { Supplier } from "@/models/Supplier";
import { supplierSchema } from "@/lib/validation/supplier.schema";

export async function GET(request: Request) {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q");
    const filter: Record<string, unknown> = { organizationId: session.user.organizationId, isActive: true };
    if (q) filter.name = { $regex: q, $options: "i" };
    const suppliers = await Supplier.find(filter).sort({ name: 1 });
    return Response.json({ suppliers });
  } catch (err) {
    return errorToResponse(err);
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    requireRole(session, ["COMPANY_ADMIN", "ACCOUNTANT"]);
    await connectToDatabase();
    const body = await request.json();
    const input = supplierSchema.parse(body);
    const supplier = await Supplier.create({ ...input, organizationId: session.user.organizationId });
    return Response.json({ supplier }, { status: 201 });
  } catch (err) {
    return errorToResponse(err);
  }
}
