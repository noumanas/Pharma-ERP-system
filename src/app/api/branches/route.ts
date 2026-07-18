import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, requireRole, errorToResponse } from "@/lib/auth/rbac";
import { Branch } from "@/models/Branch";
import { branchSchema } from "@/lib/validation/branch.schema";

export async function GET() {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();
    const branches = await Branch.find({ organizationId: session.user.organizationId, isActive: true }).sort({
      name: 1,
    });
    return Response.json({ branches });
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
    const input = branchSchema.parse(body);
    const branch = await Branch.create({ ...input, organizationId: session.user.organizationId });
    return Response.json({ branch }, { status: 201 });
  } catch (err) {
    return errorToResponse(err);
  }
}
