"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Receipt,
  Package,
  Boxes,
  Users,
  Truck,
  Settings as SettingsIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/utils/constants";

type NavItem = {
  href: string;
  label: string;
  roles: Role[];
  icon: React.ComponentType<{ className?: string }>;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["SUPER_ADMIN", "COMPANY_ADMIN", "SALESMAN", "ACCOUNTANT", "WAREHOUSE"] },
  { href: "/sales", label: "Sales", icon: Receipt, roles: ["SUPER_ADMIN", "COMPANY_ADMIN", "SALESMAN", "ACCOUNTANT"] },
  { href: "/products", label: "Products", icon: Package, roles: ["SUPER_ADMIN", "COMPANY_ADMIN", "SALESMAN", "WAREHOUSE"] },
  { href: "/inventory", label: "Inventory", icon: Boxes, roles: ["SUPER_ADMIN", "COMPANY_ADMIN", "WAREHOUSE", "SALESMAN"] },
  { href: "/customers", label: "Customers", icon: Users, roles: ["SUPER_ADMIN", "COMPANY_ADMIN", "SALESMAN", "ACCOUNTANT"] },
  { href: "/suppliers", label: "Suppliers", icon: Truck, roles: ["SUPER_ADMIN", "COMPANY_ADMIN", "ACCOUNTANT"] },
  { href: "/settings/organization", label: "Settings", icon: SettingsIcon, roles: ["SUPER_ADMIN", "COMPANY_ADMIN"] },
];

export function Sidebar({
  role,
  mobileOpen = false,
  onNavigate,
}: {
  role: Role;
  mobileOpen?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 -translate-x-full flex-col gap-1 border-r bg-sidebar p-4 transition-transform duration-200 ease-in-out",
        "lg:static lg:z-auto lg:w-56 lg:translate-x-0",
        "print:hidden",
        mobileOpen && "translate-x-0",
      )}
    >
      <div className="mb-4 px-2 text-lg font-semibold text-sidebar-foreground">Pharma ERP</div>
      {NAV_ITEMS.filter((item) => item.roles.includes(role)).map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              isActive && "bg-sidebar-accent text-sidebar-accent-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
