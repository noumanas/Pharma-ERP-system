import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { User } from "@/models/User";
import { Branch } from "@/models/Branch";
import { SettingsNav } from "@/components/settings/settings-nav";
import { UsersPageClient } from "@/components/settings/users-page-client";

export default async function UsersSettingsPage() {
  const session = await auth();
  if (session!.user.role !== "COMPANY_ADMIN" && !session!.user.isSuperAdmin) redirect("/dashboard");

  await connectToDatabase();
  const [users, branches] = await Promise.all([
    User.find({ organizationId: session!.user.organizationId }).sort({ name: 1 }).lean(),
    Branch.find({ organizationId: session!.user.organizationId, isActive: true }).sort({ name: 1 }).lean(),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <SettingsNav />
      <UsersPageClient
        initialUsers={JSON.parse(JSON.stringify(users))}
        branches={JSON.parse(JSON.stringify(branches))}
      />
    </div>
  );
}
