import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, errorToResponse } from "@/lib/auth/rbac";
import { findProductByBarcode, searchProducts } from "@/lib/services/product.service";

export async function GET(request: Request) {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const barcode = searchParams.get("barcode");
    const q = searchParams.get("q");

    if (barcode) {
      const product = await findProductByBarcode(session.user.organizationId, barcode);
      return Response.json({ product });
    }

    if (q) {
      const products = await searchProducts(session.user.organizationId, q);
      return Response.json({ products });
    }

    return Response.json({ products: [] });
  } catch (err) {
    return errorToResponse(err);
  }
}
