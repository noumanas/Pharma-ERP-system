import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, requireRole, errorToResponse } from "@/lib/auth/rbac";
import { Manufacturer } from "@/models/Manufacturer";
import { manufacturerSchema } from "@/lib/validation/manufacturer.schema";

export async function GET() {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();
    const manufacturers = await Manufacturer.find({
      organizationId: session.user.organizationId,
      isActive: true,
    }).sort({ name: 1 });
    return Response.json({ manufacturers });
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
    const input = manufacturerSchema.parse(body);
    const manufacturer = await Manufacturer.create({
      ...input,
      organizationId: session.user.organizationId,
    });
    return Response.json({ manufacturer }, { status: 201 });
  } catch (err) {
    return errorToResponse(err);
  }
}
