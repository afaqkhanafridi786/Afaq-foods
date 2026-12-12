import { Suspense } from "react";
import type { Metadata } from "next";
import { PageContainer } from "@/components/ui/PageContainer";
import { LoadingState } from "@/components/ui/States";
import { requireUser } from "@/lib/permissions/auth";
import { getUserAccountData } from "@/server/services/auth";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout",
};

async function CheckoutContent() {
  const sessionUser = await requireUser("/login?callbackUrl=/checkout");
  const account = await getUserAccountData(sessionUser.id);

  return (
    <CheckoutForm
      defaultName={account?.name || sessionUser.name || ""}
      defaultPhone={account?.phone || ""}
      savedAddresses={account?.addresses ?? []}
    />
  );
}

export default function CheckoutPage() {
  return (
    <PageContainer className="py-10 sm:py-12">
      <h1 className="mb-8 text-3xl font-bold text-text sm:text-4xl">Checkout</h1>
      <Suspense fallback={<LoadingState message="Loading checkout..." />}>
        <CheckoutContent />
      </Suspense>
    </PageContainer>
  );
}
