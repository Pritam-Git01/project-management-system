"use client";

import { usePathname, useRouter } from "next/navigation";
import { useOrganizationStore } from "@/stores/organization-store";
import { ChevronRight, LogOut, User } from "lucide-react";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentOrganization, clearOrganization } = useOrganizationStore();

  const handleLogout = () => {
    clearOrganization();
    router.push("/");
  };

  // Generate breadcrumbs from pathname
  const getBreadcrumbs = () => {
    if (!currentOrganization) return [];

    const parts = pathname.split("/").filter(Boolean);
    const breadcrumbs: { label: string; href?: string }[] = [
      { label: currentOrganization.name, href: `/organizations/${currentOrganization.slug}` },
    ];

    // Skip 'organizations' and slug
    for (let i = 2; i < parts.length; i++) {
      const part = parts[i];
      const href = "/" + parts.slice(0, i + 1).join("/");

      if (part === "projects") {
        breadcrumbs.push({ label: "Projects", href });
      } else if (parts[i - 1] === "projects") {
        // This is a project ID
        breadcrumbs.push({ label: "Project Details", href });
      } else if (part === "tasks") {
        breadcrumbs.push({ label: "Tasks" });
      } else if (part === "settings") {
        breadcrumbs.push({ label: "Settings" });
      } else {
        breadcrumbs.push({ label: part.charAt(0).toUpperCase() + part.slice(1) });
      }
    }

    return breadcrumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1 text-sm">
        {breadcrumbs.map((crumb, index) => (
          <span key={index} className="flex items-center gap-1">
            {index > 0 && <ChevronRight className="h-4 w-4 text-slate-400" />}
            {crumb.href ? (
              <a
                href={crumb.href}
                className="text-slate-600 hover:text-slate-900"
              >
                {crumb.label}
              </a>
            ) : (
              <span className="font-medium text-slate-900">{crumb.label}</span>
            )}
          </span>
        ))}
      </nav>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5">
          <User className="h-4 w-4 text-slate-500" />
          <span className="text-sm font-medium text-slate-700">
            {currentOrganization?.contactEmail || "User"}
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <LogOut className="h-4 w-4" />
          Switch Org
        </button>
      </div>
    </header>
  );
}
