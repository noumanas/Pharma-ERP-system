import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireRole, errorToResponse } from "@/lib/auth/rbac";
import { openingStockSchema } from "@/lib/validation/stock.schema";
import { addOpeningStock } from "@/lib/services/stock.service";

export async function POST(request: Request) {
  try {
    const session = await auth();
    requireRole(session, ["COMPANY_ADMIN", "WAREHOUSE"]);
    await connectToDatabase();
    const body = await request.json();
    const input = openingStockSchema.parse(body);
    const batch = await addOpeningStock(session.user.organizationId, session.user.id, input);
    return Response.json({ batch }, { status: 201 });
  } catch (err) {
    return errorToResponse(err);
  }
}
