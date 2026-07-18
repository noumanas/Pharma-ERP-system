import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, errorToResponse } from "@/lib/auth/rbac";
import { suggestBatchesFEFO, getStockByBatch } from "@/lib/services/batch.service";

export async function GET(request: Request) {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");
    const branchId = searchParams.get("branchId") ?? session.user.branchId;

    if (productId && branchId) {
      const batches = await suggestBatchesFEFO(session.user.organizationId, branchId, productId);
      return Response.json({ batches });
    }

    const batches = await getStockByBatch(session.user.organizationId, branchId ?? undefined);
    return Response.json({ batches });
  } catch (err) {
    return errorToResponse(err);
  }
}
