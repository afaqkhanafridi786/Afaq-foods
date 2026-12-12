import type { Metadata } from "next";
import { listAdminCustomers } from "@/server/queries/admin";
import { EmptyState } from "@/components/ui/States";

export const metadata: Metadata = {
  title: "Admin Customers",
};

export default async function AdminCustomersPage() {
  const customers = await listAdminCustomers();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-text sm:text-3xl">Customers</h1>
      {customers.length === 0 ? (
        <EmptyState title="No registered customers yet" />
      ) : (
        <div className="overflow-x-auto rounded-[16px] border border-border bg-surface">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-border bg-page text-xs font-semibold uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-semibold text-text">{c.name}</td>
                  <td className="px-4 py-3 text-muted">{c.email}</td>
                  <td className="px-4 py-3 text-muted">{c.phone || "—"}</td>
                  <td className="px-4 py-3 font-semibold text-text">{c._count.orders}</td>
                  <td className="px-4 py-3 text-muted">
                    {c.createdAt.toLocaleDateString("en-PK")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
