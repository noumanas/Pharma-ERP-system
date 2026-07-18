import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { requireSession, requireRole, errorToResponse } from "@/lib/auth/rbac";
import { Product } from "@/models/Product";
import { productSchema } from "@/lib/validation/product.schema";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    requireSession(session);
    await connectToDatabase();
    const { id } = await params;
    const product = await Product.findOne({ _id: id, organizationId: session.user.organizationId });
    if (!product) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ product });
  } catch (err) {
    return errorToResponse(err);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    requireRole(session, ["COMPANY_ADMIN"]);
    await connectToDatabase();
    const { id } = await params;
    const body = await request.json();
    const input = productSchema.partial().parse(body);
    const product = await Product.findOneAndUpdate(
      { _id: id, organizationId: session.user.organizationId },
      input,
      { returnDocument: "after" },
    );
    if (!product) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ product });
  } catch (err) {
    return errorToResponse(err);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    requireRole(session, ["COMPANY_ADMIN"]);
    await connectToDatabase();
    const { id } = await params;
    const product = await Product.findOneAndUpdate(
      { _id: id, organizationId: session.user.organizationId },
      { isActive: false },
      { returnDocument: "after" },
    );
    if (!product) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ product });
  } catch (err) {
    return errorToResponse(err);
  }
}
