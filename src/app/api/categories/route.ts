import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, requireRole, errorToResponse } from "@/lib/auth/rbac";
import { Category } from "@/models/Category";
import { categorySchema } from "@/lib/validation/manufacturer.schema";

export async function GET() {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();
    const categories = await Category.find({
      organizationId: session.user.organizationId,
      isActive: true,
    }).sort({ name: 1 });
    return Response.json({ categories });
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
    const input = categorySchema.parse(body);
    const category = await Category.create({ ...input, organizationId: session.user.organizationId });
    return Response.json({ category }, { status: 201 });
  } catch (err) {
    return errorToResponse(err);
  }
}
