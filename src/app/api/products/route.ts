import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, requireRole, errorToResponse } from "@/lib/auth/rbac";
import { Product } from "@/models/Product";
import { productSchema } from "@/lib/validation/product.schema";

export async function GET(request: Request) {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q");
    const filter: Record<string, unknown> = { organizationId: session.user.organizationId, isActive: true };
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { genericName: { $regex: q, $options: "i" } },
        { barcode: { $regex: q, $options: "i" } },
      ];
    }

    const products = await Product.find(filter)
      .sort({ name: 1 })
      .populate("manufacturerId", "name")
      .populate("categoryId", "name")
      .populate("brandId", "name");
    return Response.json({ products });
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
    const input = productSchema.parse(body);
    const product = await Product.create({ ...input, organizationId: session.user.organizationId });
    return Response.json({ product }, { status: 201 });
  } catch (err) {
    return errorToResponse(err);
  }
}
