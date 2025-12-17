"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useOrganizationStore } from "@/stores/organization-store";
import { useUIStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";
import {
  Building2,
  FolderKanban,
  LayoutDashboard,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const navItems = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "",
  },
  {
    label: "Projects",
    icon: FolderKanban,
    href: "/projects",
  },
  {
    label: "Settings",
    icon: Settings,
    href: "/settings",
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { currentOrganization } = useOrganizationStore();
  const { sidebarOpen, toggleSidebar } = useUIStore();

  if (!currentOrganization) return null;

  const baseUrl = `/organizations/${currentOrganization.slug}`;

  return (
    <aside
      className={cn(
        "relative flex flex-col border-r bg-white transition-all duration-300",
        sidebarOpen ? "w-64" : "w-16"
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b px-4">
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary">
          <Building2 className="h-5 w-5 text-primary-foreground" />
        </div>
        {sidebarOpen && (
          <span className="truncate font-bold">ProjectHub</span>
        )}
      </div>

      {/* Organization Info */}
      {sidebarOpen && (
        <div className="border-b p-4">
          <Link
            href="/"
            className="block rounded-lg bg-slate-50 p-3 transition-colors hover:bg-slate-100"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Organization
            </p>
            <p className="mt-1 truncate font-semibold text-slate-900">
              {currentOrganization.name}
            </p>
          </Link>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-2">
        {navItems.map((item) => {
          const href = `${baseUrl}${item.href}`;
          const isActive =
            item.href === ""
              ? pathname === baseUrl
              : pathname.startsWith(href);

          return (
            <Link
              key={item.label}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <item.icon className="h-5 w-5 flex-shrink-0" />
              {sidebarOpen && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Toggle Button */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-20 flex h-6 w-6 items-center justify-center rounded-full border bg-white shadow-sm transition-colors hover:bg-slate-50"
      >
        {sidebarOpen ? (
          <ChevronLeft className="h-4 w-4" />
        ) : (
          <ChevronRight className="h-4 w-4" />
        )}
      </button>
    </aside>
  );
}
