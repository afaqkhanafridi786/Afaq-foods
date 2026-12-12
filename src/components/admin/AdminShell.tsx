"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, Tags, ShoppingBag, Users } from "lucide-react";
import { PageContainer } from "@/components/ui/PageContainer";

const adminNav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag, exact: false },
  { href: "/admin/products", label: "Products", icon: Package, exact: false },
  { href: "/admin/categories", label: "Categories", icon: Tags, exact: false },
  { href: "/admin/customers", label: "Customers", icon: Users, exact: false },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <PageContainer className="py-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Sidebar / Top Nav */}
        <aside className="w-full shrink-0 rounded-[16px] border border-border bg-surface p-3 lg:w-60">
          <div className="mb-2 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-muted">
            Admin Panel
          </div>
          <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col" aria-label="Admin navigation">
            {adminNav.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex min-h-[42px] shrink-0 items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-brand-black text-brand-yellow"
                      : "text-text hover:bg-page"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </PageContainer>
  );
}
