import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { MapPin, Package, ShieldCheck, User as UserIcon, LogOut } from "lucide-react";
import { PageContainer } from "@/components/ui/PageContainer";
import { LoadingState } from "@/components/ui/States";
import { requireUser } from "@/lib/permissions/auth";
import { getUserAccountData } from "@/server/services/auth";
import { logoutAction } from "@/server/actions/auth";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "My Account",
};

async function AccountContent() {
  const sessionUser = await requireUser("/login");
  const account = await getUserAccountData(sessionUser.id);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-text">
            Hello, {account?.name || sessionUser.name || "Customer"}
          </h1>
          <p className="mt-1 text-sm text-muted">{account?.email || sessionUser.email}</p>
        </div>
        <form action={logoutAction}>
          <Button type="submit" variant="secondary" size="sm">
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </Button>
        </form>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/orders"
          className="rounded-[16px] border border-border bg-surface p-6 transition-shadow hover:shadow-md"
        >
          <Package className="h-6 w-6 text-brand-red" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-text">My Orders</h2>
          <p className="mt-1 text-sm text-muted">Track active orders and view past order receipts.</p>
        </Link>

        <Link
          href="/account/profile"
          className="rounded-[16px] border border-border bg-surface p-6 transition-shadow hover:shadow-md"
        >
          <UserIcon className="h-6 w-6 text-brand-red" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-text">Profile Details</h2>
          <p className="mt-1 text-sm text-muted">Update your name and contact phone number.</p>
        </Link>

        <Link
          href="/account/addresses"
          className="rounded-[16px] border border-border bg-surface p-6 transition-shadow hover:shadow-md"
        >
          <MapPin className="h-6 w-6 text-brand-red" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-text">
            Saved Addresses ({account?.addresses.length ?? 0})
          </h2>
          <p className="mt-1 text-sm text-muted">Manage your delivery addresses in Islamabad.</p>
        </Link>

        {sessionUser.role === "ADMIN" && (
          <Link
            href="/admin"
            className="rounded-[16px] border border-brand-yellow bg-brand-black p-6 text-brand-white transition-shadow hover:shadow-md"
          >
            <ShieldCheck className="h-6 w-6 text-brand-yellow" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold">Admin Dashboard</h2>
            <p className="mt-1 text-sm text-gray-300">Manage menu, categories, orders, and customers.</p>
          </Link>
        )}
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <PageContainer className="py-10 sm:py-12">
      <Suspense fallback={<LoadingState message="Loading account..." />}>
        <AccountContent />
      </Suspense>
    </PageContainer>
  );
}
