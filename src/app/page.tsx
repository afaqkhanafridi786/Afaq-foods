import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Flame, ShoppingBag, Utensils } from "lucide-react";
import { PageContainer } from "@/components/ui/PageContainer";
import { ProductCard } from "@/components/menu/ProductCard";
import { getFeaturedProducts } from "@/server/queries/catalogue";

const categories = [
  { name: "Burgers", slug: "burgers", desc: "Crispy & grilled patties" },
  { name: "Fries", slug: "fries", desc: "Golden, loaded & classic" },
  { name: "Shawarma", slug: "shawarma", desc: "Freshly wrapped & sauced" },
  { name: "Paratha Rolls", slug: "paratha-rolls", desc: "Flaky, hot & filling" },
];

async function FeaturedPicks() {
  const featured = await getFeaturedProducts();
  if (featured.length === 0) return null;

  return (
    <section className="py-12 sm:py-16">
      <PageContainer>
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-text sm:text-3xl">Popular Picks</h2>
            <p className="mt-1 text-sm text-muted">Customer favorites from our menu.</p>
          </div>
          <Link href="/menu" className="text-sm font-semibold text-brand-red hover:underline">
            Explore Full Menu →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </PageContainer>
    </section>
  );
}

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-brand-black py-16 text-brand-white sm:py-24">
        <PageContainer>
          <div className="max-w-2xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-yellow/30 bg-brand-charcoal px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-yellow">
              <Flame className="h-3.5 w-3.5 text-brand-red" aria-hidden="true" />
              Islamabad • Fresh. Hot. Delicious.
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Big Taste. <span className="text-brand-yellow">Good Price.</span>
            </h1>
            <p className="text-base leading-relaxed text-gray-300 sm:text-lg">
              Budget-friendly burgers, crispy fries, shawarma, and paratha rolls prepared fresh to order for home delivery, takeaway, or dine-in.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/menu"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-[12px] bg-brand-yellow px-6 py-3 text-base font-semibold text-brand-black transition-colors hover:bg-[#f0ba18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow"
              >
                <span>Explore Menu</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/offers"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-[12px] border border-white/20 bg-brand-charcoal px-6 py-3 text-base font-medium text-brand-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow"
              >
                <span>View Offers</span>
              </Link>
            </div>
          </div>
        </PageContainer>
      </section>

      {/* Category Shortcuts */}
      <section className="py-12 sm:py-16">
        <PageContainer>
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-text sm:text-3xl">Browse by Category</h2>
              <p className="mt-1 text-sm text-muted">Pick your favorite comfort food.</p>
            </div>
            <Link href="/menu" className="text-sm font-semibold text-brand-red hover:underline">
              Full Menu →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/menu?category=${cat.slug}`}
                className="group rounded-[16px] border border-border bg-surface p-5 transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
              >
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-black text-brand-yellow group-hover:bg-brand-red group-hover:text-brand-white transition-colors">
                  <Utensils className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-text">{cat.name}</h3>
                <p className="mt-1 text-sm text-muted">{cat.desc}</p>
              </Link>
            ))}
          </div>
        </PageContainer>
      </section>

      {/* Featured Picks from PostgreSQL */}
      <Suspense fallback={null}>
        <FeaturedPicks />
      </Suspense>

      {/* How Ordering Works */}
      <section className="border-t border-border bg-surface py-12 sm:py-16">
        <PageContainer>
          <h2 className="text-center text-2xl font-bold text-text sm:text-3xl">
            How Ordering Works
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {[
              {
                step: "1",
                title: "Choose Your Food",
                desc: "Browse burgers, fries, shawarma, and paratha rolls with optional add-ons.",
              },
              {
                step: "2",
                title: "Pick Order Type",
                desc: "Select Home Delivery, Takeaway, or Dine-in at checkout.",
              },
              {
                step: "3",
                title: "Enjoy Fresh",
                desc: "Track your order status from kitchen preparation to completion.",
              },
            ].map((item) => (
              <div key={item.step} className="rounded-[16px] border border-border bg-page p-6">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-red text-sm font-bold text-brand-white">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-text">{item.title}</h3>
                <p className="mt-1.5 text-sm text-muted">{item.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link
              href="/menu"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-brand-black px-5 py-2.5 text-sm font-semibold text-brand-white hover:bg-brand-charcoal"
            >
              <ShoppingBag className="h-4 w-4 text-brand-yellow" aria-hidden="true" />
              <span>Start Your Order</span>
            </Link>
          </div>
        </PageContainer>
      </section>
    </div>
  );
}
