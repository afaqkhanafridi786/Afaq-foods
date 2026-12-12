import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { PageContainer } from "@/components/ui/PageContainer";
import { LoadingState } from "@/components/ui/States";
import { requireUser } from "@/lib/permissions/auth";
import { getUserAccountData } from "@/server/services/auth";
import { AddressManager } from "@/components/account/AddressManager";

export const metadata: Metadata = {
  title: "Saved Addresses",
};

async function AddressesContent() {
  const sessionUser = await requireUser("/login");
  const account = await getUserAccountData(sessionUser.id);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/account" className="text-sm font-medium text-muted hover:text-text">
          ← Back to Account
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-text sm:text-3xl">Saved Addresses</h1>
      </div>
      <AddressManager addresses={account?.addresses ?? []} />
    </div>
  );
}

export default function AddressesPage() {
  return (
    <PageContainer className="py-10 sm:py-12">
      <Suspense fallback={<LoadingState message="Loading addresses..." />}>
        <AddressesContent />
      </Suspense>
    </PageContainer>
  );
}
