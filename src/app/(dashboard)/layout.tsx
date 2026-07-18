import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { Organization } from "@/models/Organization";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  await connectToDatabase();
  const org = await Organization.findById(session.user.organizationId).lean();

  return (
    <DashboardShell role={session.user.role} name={session.user.name ?? ""} orgName={org?.name ?? ""}>
      {children}
    </DashboardShell>
  );
}
