import { Suspense } from "react";
import type { Metadata } from "next";
import { PageContainer } from "@/components/ui/PageContainer";
import { LoadingState } from "@/components/ui/States";
import { CartView } from "@/components/cart/CartView";
import { getCurrentUser } from "@/lib/permissions/auth";

export const metadata: Metadata = {
  title: "Your Cart",
};

async function CartContent() {
  const user = await getCurrentUser();
  return <CartView isAuthenticated={Boolean(user)} />;
}

export default function CartPage() {
  return (
    <PageContainer className="py-10 sm:py-12">
      <h1 className="mb-8 text-3xl font-bold text-text sm:text-4xl">Your Cart</h1>
      <Suspense fallback={<LoadingState message="Loading cart..." />}>
        <CartContent />
      </Suspense>
    </PageContainer>
  );
}
