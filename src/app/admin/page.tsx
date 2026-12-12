import Link from "next/link";
import type { Metadata } from "next";
import { Package, ShoppingBag, Clock, Users } from "lucide-react";
import { getAdminDashboardStats } from "@/server/queries/admin";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();

  const cards = [
    { label: "Total Orders", value: stats.totalOrders, icon: ShoppingBag, href: "/admin/orders" },
    { label: "Active / Pending Orders", value: stats.pendingOrders, icon: Clock, href: "/admin/orders" },
    { label: "Menu Products", value: stats.totalProducts, icon: Package, href: "/admin/products" },
    { label: "Registered Customers", value: stats.totalCustomers, icon: Users, href: "/admin/customers" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text sm:text-3xl">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-muted">
          Live counts from PostgreSQL for Afaq Foods operations.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="flex items-center justify-between rounded-[16px] border border-border bg-surface p-6 transition-shadow hover:shadow-md"
            >
              <div>
                <span className="text-sm font-medium text-muted">{card.label}</span>
                <p className="mt-1 text-3xl font-extrabold text-text">{card.value}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-black text-brand-yellow">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
