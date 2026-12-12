import type { Metadata } from "next";
import { PageContainer } from "@/components/ui/PageContainer";

export const metadata: Metadata = {
  title: "Contact",
};

export default function ContactPage() {
  return (
    <PageContainer className="py-10 sm:py-14">
      <div className="mx-auto max-w-2xl space-y-6 rounded-[18px] border border-border bg-surface p-6 sm:p-10">
        <h1 className="text-3xl font-bold text-text">Contact Afaq Foods</h1>
        <p className="text-sm text-muted">
          Market: Islamabad, Pakistan
        </p>
        <div className="rounded-[12px] border border-amber-300 bg-amber-50 p-4 text-sm text-warning">
          <strong>Development Placeholder:</strong> Exact street address, customer phone number, and daily opening hours will be published here once confirmed by the business.
        </div>
        <div className="space-y-2 text-sm text-text">
          <p>
            <strong>Order Types Supported:</strong> Home Delivery (selected Islamabad sectors), Takeaway, and Dine-in.
          </p>
        </div>
      </div>
    </PageContainer>
  );
}
