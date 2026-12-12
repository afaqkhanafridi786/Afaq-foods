import type { Metadata } from "next";
import { PageContainer } from "@/components/ui/PageContainer";
import { RegisterForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: "Create Account",
};

export default function RegisterPage() {
  return (
    <PageContainer className="py-12 sm:py-16">
      <div className="mx-auto max-w-md rounded-[18px] border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <div className="mb-6 text-center">
          <span className="inline-block rounded-md bg-brand-black px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-yellow">
            AFAQ FOODS
          </span>
          <h1 className="mt-3 text-2xl font-bold text-text">Create your account</h1>
          <p className="mt-1 text-sm text-muted">Save delivery addresses and view your order history.</p>
        </div>
        <RegisterForm />
      </div>
    </PageContainer>
  );
}
