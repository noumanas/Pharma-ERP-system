"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/settings/organization", label: "Organization" },
  { href: "/settings/branches", label: "Branches" },
  { href: "/settings/users", label: "Users" },
];

export function SettingsNav() {
  const pathname = usePathname();
  return (
    <div className="flex gap-2 border-b pb-2">
      {TABS.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={cn(
            "rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted",
            pathname === tab.href && "bg-muted text-foreground",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
