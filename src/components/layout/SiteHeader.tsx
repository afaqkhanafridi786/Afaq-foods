"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, User, X, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { PageContainer } from "@/components/ui/PageContainer";
import { useCart } from "@/components/cart/CartContext";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "About" },
  { href: "/offers", label: "Offers" },
  { href: "/contact", label: "Contact" },
];

export interface HeaderUser {
  name?: string | null;
  role?: "CUSTOMER" | "ADMIN";
}

interface SiteHeaderProps {
  user?: HeaderUser | null;
  cartCount?: number;
}

export function SiteHeader({ user = null }: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalQuantity: cartCount } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-brand-black text-brand-white">
      <PageContainer>
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <Link
            href="/"
            className="flex items-center gap-2 font-heading text-xl font-bold tracking-tight text-brand-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow rounded-md px-1"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-red text-sm font-extrabold text-brand-white">
              AF
            </span>
            <span>
              AFAQ <span className="text-brand-yellow">FOODS</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow ${
                    isActive
                      ? "bg-brand-charcoal text-brand-yellow"
                      : "text-gray-200 hover:bg-brand-charcoal hover:text-brand-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-brand-yellow/40 bg-brand-charcoal px-3 py-2 text-xs font-semibold text-brand-yellow hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Admin</span>
              </Link>
            )}

            <Link
              href={user ? "/account" : "/login"}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-200 hover:bg-brand-charcoal hover:text-brand-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>{user ? user.name?.split(" ")[0] || "Account" : "Sign in"}</span>
            </Link>

            <Link
              href="/cart"
              aria-label={`Cart${cartCount > 0 ? ` (${cartCount} items)` : ""}`}
              className="relative inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-brand-charcoal px-3 py-2 text-sm font-semibold text-brand-white hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow"
            >
              <ShoppingBag className="h-4 w-4 text-brand-yellow" aria-hidden="true" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-red px-1.5 text-xs font-bold text-brand-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-gray-200 hover:bg-brand-charcoal hover:text-brand-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </PageContainer>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-brand-charcoal md:hidden">
          <PageContainer className="py-3">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {navLinks.map((link) => {
                const isActive =
                  link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`min-h-[44px] flex items-center rounded-lg px-3 py-2.5 text-base font-medium ${
                      isActive
                        ? "bg-brand-black text-brand-yellow"
                        : "text-gray-200 hover:bg-brand-black/60 hover:text-brand-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}

              <div className="my-1 border-t border-white/10" />

              {user?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="min-h-[44px] flex items-center gap-2 rounded-lg px-3 py-2.5 text-base font-semibold text-brand-yellow hover:bg-brand-black/60"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Admin Dashboard</span>
                </Link>
              )}

              <Link
                href={user ? "/account" : "/login"}
                onClick={() => setMobileOpen(false)}
                className="min-h-[44px] flex items-center gap-2 rounded-lg px-3 py-2.5 text-base font-medium text-gray-200 hover:bg-brand-black/60 hover:text-brand-white"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                <span>{user ? "My Account" : "Sign in / Register"}</span>
              </Link>
            </nav>
          </PageContainer>
        </div>
      )}
    </header>
  );
}
