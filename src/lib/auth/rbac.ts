import type { Session } from "next-auth";
import type { Role } from "@/lib/utils/constants";

export class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized");
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  constructor() {
    super("Forbidden");
    this.name = "ForbiddenError";
  }
}

export function requireRole(session: Session | null, allowed: Role[]): asserts session is Session {
  if (!session?.user) throw new UnauthorizedError();
  if (session.user.isSuperAdmin) return;
  if (!allowed.includes(session.user.role)) throw new ForbiddenError();
}

export function requireSession(session: Session | null): asserts session is Session {
  if (!session?.user) throw new UnauthorizedError();
}

export function errorToResponse(err: unknown) {
  if (err instanceof UnauthorizedError) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (err instanceof ForbiddenError) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  if (err && typeof err === "object" && "name" in err && err.name === "ZodError") {
    return Response.json({ error: "Validation failed", details: err }, { status: 400 });
  }
  if (err instanceof Error) {
    console.error(err);
    return Response.json({ error: err.message }, { status: 400 });
  }
  console.error(err);
  return Response.json({ error: "Internal server error" }, { status: 500 });
}
