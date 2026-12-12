import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { PageContainer } from "@/components/ui/PageContainer";
import { LoadingState } from "@/components/ui/States";
import { requireUser } from "@/lib/permissions/auth";
import { getUserAccountData } from "@/server/services/auth";
import { ProfileForm } from "@/components/account/ProfileForm";

export const metadata: Metadata = {
  title: "Profile",
};

async function ProfileContent() {
  const sessionUser = await requireUser("/login");
  const account = await getUserAccountData(sessionUser.id);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link href="/account" className="text-sm font-medium text-muted hover:text-text">
          ← Back to Account
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-text sm:text-3xl">Profile Details</h1>
      </div>
      <div className="rounded-[16px] border border-border bg-surface p-6">
        <ProfileForm
          email={account?.email || sessionUser.email || ""}
          initialName={account?.name || ""}
          initialPhone={account?.phone || ""}
        />
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <PageContainer className="py-10 sm:py-12">
      <Suspense fallback={<LoadingState message="Loading profile..." />}>
        <ProfileContent />
      </Suspense>
    </PageContainer>
  );
}
