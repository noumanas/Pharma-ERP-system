import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, requireRole, errorToResponse } from "@/lib/auth/rbac";
import { Brand } from "@/models/Brand";
import { brandSchema } from "@/lib/validation/manufacturer.schema";

export async function GET() {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();
    const brands = await Brand.find({ organizationId: session.user.organizationId, isActive: true }).sort({
      name: 1,
    });
    return Response.json({ brands });
  } catch (err) {
    return errorToResponse(err);
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    requireRole(session, ["COMPANY_ADMIN"]);
    await connectToDatabase();
    const body = await request.json();
    const input = brandSchema.parse(body);
    const brand = await Brand.create({ ...input, organizationId: session.user.organizationId });
    return Response.json({ brand }, { status: 201 });
  } catch (err) {
    return errorToResponse(err);
  }
}
