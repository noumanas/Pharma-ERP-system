import type { Role } from "@/lib/utils/constants";
import type { DefaultSession } from "next-auth";
import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface User {
    role?: Role;
    organizationId?: string;
    branchId?: string;
    isSuperAdmin?: boolean;
  }

  interface Session {
    user: {
      id: string;
      role: Role;
      organizationId: string;
      branchId?: string;
      isSuperAdmin: boolean;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: Role;
    organizationId?: string;
    branchId?: string;
    isSuperAdmin?: boolean;
  }
}
