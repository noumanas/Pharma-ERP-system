import bcrypt from "bcryptjs";
import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireRole, errorToResponse } from "@/lib/auth/rbac";
import { User } from "@/models/User";
import { createUserSchema } from "@/lib/validation/user.schema";

export async function GET() {
  try {
    const session = await auth();
    requireRole(session, ["COMPANY_ADMIN"]);
    await connectToDatabase();
    const users = await User.find({ organizationId: session.user.organizationId }).sort({ name: 1 });
    return Response.json({ users });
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
    const input = createUserSchema.parse(body);

    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await User.create({
      organizationId: session.user.organizationId,
      branchId: input.branchId,
      name: input.name,
      email: input.email,
      role: input.role,
      passwordHash,
    });
    return Response.json({ user }, { status: 201 });
  } catch (err) {
    return errorToResponse(err);
  }
}
