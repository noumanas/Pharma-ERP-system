import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, errorToResponse } from "@/lib/auth/rbac";
import { getLowStockProducts } from "@/lib/services/batch.service";

export async function GET(request: Request) {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get("branchId") ?? undefined;
    const lowStock = await getLowStockProducts(session.user.organizationId, branchId);
    return Response.json({ lowStock });
  } catch (err) {
    return errorToResponse(err);
  }
}
