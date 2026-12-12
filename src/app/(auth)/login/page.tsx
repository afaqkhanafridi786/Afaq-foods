import { Suspense } from "react";
import type { Metadata } from "next";
import { PageContainer } from "@/components/ui/PageContainer";
import { LoginForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function LoginPage() {
  return (
    <PageContainer className="py-12 sm:py-16">
      <div className="mx-auto max-w-md rounded-[18px] border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <div className="mb-6 text-center">
          <span className="inline-block rounded-md bg-brand-black px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-yellow">
            AFAQ FOODS
          </span>
          <h1 className="mt-3 text-2xl font-bold text-text">Welcome back</h1>
          <p className="mt-1 text-sm text-muted">Sign in to place orders and track deliveries.</p>
        </div>
        <Suspense fallback={<div className="h-48 animate-pulse rounded-lg bg-page" />}>
          <LoginForm />
        </Suspense>
      </div>
    </PageContainer>
  );
}
