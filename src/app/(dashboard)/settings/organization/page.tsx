import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { Organization } from "@/models/Organization";
import { SettingsNav } from "@/components/settings/settings-nav";
import { OrganizationForm } from "@/components/settings/organization-form";

export default async function OrganizationSettingsPage() {
  const session = await auth();
  if (session!.user.role !== "COMPANY_ADMIN" && !session!.user.isSuperAdmin) redirect("/dashboard");

  await connectToDatabase();
  const org = await Organization.findById(session!.user.organizationId).lean();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <SettingsNav />
      <OrganizationForm organization={JSON.parse(JSON.stringify(org))} />
    </div>
  );
}
