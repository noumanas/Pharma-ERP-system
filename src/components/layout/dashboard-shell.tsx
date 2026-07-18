"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import type { Role } from "@/lib/utils/constants";

export function DashboardShell({
  role,
  name,
  orgName,
  children,
}: {
  role: Role;
  name: string;
  orgName: string;
  children: React.ReactNode;
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden print:h-auto print:overflow-visible">
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden print:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden
        />
      )}
      <Sidebar role={role} mobileOpen={mobileNavOpen} onNavigate={() => setMobileNavOpen(false)} />
      <div className="flex flex-1 flex-col overflow-hidden print:overflow-visible">
        <Topbar name={name} role={role} orgName={orgName} onMenuClick={() => setMobileNavOpen(true)} />
        <main className="flex-1 overflow-y-auto bg-muted/20 p-4 sm:p-6 print:overflow-visible print:bg-white print:p-0">
          {children}
        </main>
      </div>
    </div>
  );
}
