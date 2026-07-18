import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, requireRole, errorToResponse } from "@/lib/auth/rbac";
import { Organization } from "@/models/Organization";

export async function GET() {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();
    const org = await Organization.findById(session.user.organizationId).lean();
    return Response.json({ organization: org });
  } catch (err) {
    return errorToResponse(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth();
    requireRole(session, ["COMPANY_ADMIN"]);
    await connectToDatabase();
    const body = await request.json();
    const org = await Organization.findByIdAndUpdate(
      session.user.organizationId,
      {
        name: body.name,
        legalName: body.legalName,
        logoUrl: body.logoUrl,
        ntn: body.ntn,
        strn: body.strn,
        address: body.address,
        city: body.city,
        phone: body.phone,
        email: body.email,
        licenseNo: body.licenseNo,
      },
      { returnDocument: "after" },
    );
    return Response.json({ organization: org });
  } catch (err) {
    return errorToResponse(err);
  }
}
