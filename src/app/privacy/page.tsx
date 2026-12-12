import type { Metadata } from "next";
import { PageContainer } from "@/components/ui/PageContainer";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <PageContainer className="py-10 sm:py-14">
      <div className="mx-auto max-w-3xl space-y-4 rounded-[18px] border border-border bg-surface p-6 sm:p-10">
        <h1 className="text-3xl font-bold text-text">Privacy Policy (MVP Draft)</h1>
        <p className="text-sm text-muted">
          This application is a university/portfolio MVP for Afaq Foods.
        </p>
        <p className="text-sm leading-relaxed text-text">
          Account details (name, email, phone number) and saved delivery addresses are stored in PostgreSQL solely to process your food orders and display your order history. Passwords are stored as cryptographic hashes.
        </p>
        <p className="text-sm leading-relaxed text-text">
          Online payment in this MVP is a simulated demonstration only. No credit card numbers, CVVs, wallet passwords, or banking credentials are collected or stored.
        </p>
      </div>
    </PageContainer>
  );
}
