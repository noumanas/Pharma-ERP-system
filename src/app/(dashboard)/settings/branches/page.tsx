import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { Branch } from "@/models/Branch";
import { SettingsNav } from "@/components/settings/settings-nav";
import { BranchesPageClient } from "@/components/settings/branches-page-client";

export default async function BranchesSettingsPage() {
  const session = await auth();
  if (session!.user.role !== "COMPANY_ADMIN" && !session!.user.isSuperAdmin) redirect("/dashboard");

  await connectToDatabase();
  const branches = await Branch.find({ organizationId: session!.user.organizationId, isActive: true })
    .sort({ name: 1 })
    .lean();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <SettingsNav />
      <BranchesPageClient initialBranches={JSON.parse(JSON.stringify(branches))} />
    </div>
  );
}
