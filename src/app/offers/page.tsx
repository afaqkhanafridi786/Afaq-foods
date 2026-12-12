import type { Metadata } from "next";
import Link from "next/link";
import { PageContainer } from "@/components/ui/PageContainer";
import { StatusBadge } from "@/components/ui/StatusBadge";

export const metadata: Metadata = {
  title: "Offers & Deals",
};

const demoOffers = [
  {
    title: "Student Zinger Value",
    badge: "Sample Promo",
    description: "Pair any Classic Zinger Burger with our Regular Fries Side add-on at checkout.",
    href: "/menu/classic-zinger-burger",
  },
  {
    title: "Shawarma & Garlic Mayo",
    badge: "Popular Pick",
    description: "Try our Classic Chicken Shawarma with extra garlic mayo dip.",
    href: "/menu/classic-chicken-shawarma",
  },
  {
    title: "Paratha Roll Cravings",
    badge: "Freshly Rolled",
    description: "Chicken Tikka & Malai Boti Paratha Rolls prepared hot to order.",
    href: "/menu?category=paratha-rolls",
  },
];

export default function OffersPage() {
  return (
    <PageContainer className="py-10 sm:py-14">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text sm:text-4xl">Offers &amp; Highlights</h1>
        <p className="mt-2 text-sm text-muted">
          Promotional highlights for our Islamabad menu. (Sample MVP promotional content.)
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        {demoOffers.map((offer) => (
          <div
            key={offer.title}
            className="flex flex-col justify-between rounded-[16px] border border-border bg-surface p-6"
          >
            <div>
              <StatusBadge tone="brand">{offer.badge}</StatusBadge>
              <h2 className="mt-3 text-xl font-bold text-text">{offer.title}</h2>
              <p className="mt-2 text-sm text-muted">{offer.description}</p>
            </div>
            <Link
              href={offer.href}
              className="mt-5 inline-flex items-center text-sm font-semibold text-brand-red hover:underline"
            >
              Order Now →
            </Link>
          </div>
        ))}
      </div>
    </PageContainer>
  );
}
