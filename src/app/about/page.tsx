import type { Metadata } from "next";
import Link from "next/link";
import { PageContainer } from "@/components/ui/PageContainer";

export const metadata: Metadata = {
  title: "About Us",
};

export default function AboutPage() {
  return (
    <PageContainer className="py-10 sm:py-14">
      <div className="mx-auto max-w-3xl space-y-6 rounded-[18px] border border-border bg-surface p-6 sm:p-10">
        <span className="inline-block rounded-full bg-brand-yellow/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-black">
          About Afaq Foods
        </span>
        <h1 className="text-3xl font-bold text-text sm:text-4xl">
          Fresh. Hot. Delicious.
        </h1>
        <p className="text-base leading-relaxed text-muted">
          Afaq Foods is a fast-food brand focused on serving students, families, and local customers in Islamabad with budget-friendly burgers, crispy fries, shawarma, and paratha rolls.
        </p>
        <p className="text-base leading-relaxed text-muted">
          Our ordering platform supports Home Delivery, Takeaway, and Dine-in orders with transparent PKR pricing and optional item customizations.
        </p>
        <div className="pt-2">
          <Link
            href="/menu"
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-brand-yellow px-5 py-2.5 text-sm font-semibold text-brand-black hover:bg-[#f0ba18]"
          >
            Explore Our Menu
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
