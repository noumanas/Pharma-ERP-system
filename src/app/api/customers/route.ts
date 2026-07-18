import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, requireRole, errorToResponse } from "@/lib/auth/rbac";
import { Customer } from "@/models/Customer";
import { customerSchema } from "@/lib/validation/customer.schema";

export async function GET(request: Request) {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q");
    const filter: Record<string, unknown> = { organizationId: session.user.organizationId, isActive: true };
    if (q) {
      filter.$or = [
        { shopName: { $regex: q, $options: "i" } },
        { ownerName: { $regex: q, $options: "i" } },
        { phone: { $regex: q, $options: "i" } },
      ];
    }
    const customers = await Customer.find(filter).sort({ shopName: 1 });
    return Response.json({ customers });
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
    const input = customerSchema.parse(body);
    const customer = await Customer.create({ ...input, organizationId: session.user.organizationId });
    return Response.json({ customer }, { status: 201 });
  } catch (err) {
    return errorToResponse(err);
  }
}
