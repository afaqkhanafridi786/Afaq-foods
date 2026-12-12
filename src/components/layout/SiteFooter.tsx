import Link from "next/link";
import { PageContainer } from "@/components/ui/PageContainer";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-brand-black text-gray-300">
      <PageContainer className="py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2 font-heading text-lg font-bold text-brand-white">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-brand-red text-xs font-extrabold text-brand-white">
                AF
              </span>
              <span>
                AFAQ <span className="text-brand-yellow">FOODS</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-gray-400">
              Fresh. Hot. Delicious. Budget-friendly burgers, fries, shawarma, and paratha rolls in Islamabad.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-brand-white">
              Explore
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-brand-yellow">Home</Link></li>
              <li><Link href="/menu" className="hover:text-brand-yellow">Menu</Link></li>
              <li><Link href="/offers" className="hover:text-brand-yellow">Offers &amp; Deals</Link></li>
              <li><Link href="/about" className="hover:text-brand-yellow">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-brand-yellow">Contact</Link></li>
            </ul>
          </div>

          {/* Legal & Account */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-brand-white">
              Customer
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/cart" className="hover:text-brand-yellow">My Cart</Link></li>
              <li><Link href="/orders" className="hover:text-brand-yellow">My Orders</Link></li>
              <li><Link href="/privacy" className="hover:text-brand-yellow">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-brand-yellow">Terms of Service</Link></li>
            </ul>
          </div>

          {/* Placeholder Contact */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-brand-white">
              Location &amp; Hours
            </h3>
            <p className="text-sm text-gray-400">
              Islamabad, Pakistan
            </p>
            <p className="mt-2 rounded-md border border-white/10 bg-brand-charcoal px-2.5 py-1.5 text-xs text-gray-400">
              Development placeholder: Street address, phone number, and hours will be published once confirmed.
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-6 text-center text-xs text-gray-500">
          © 2026 Afaq Foods. University / Portfolio MVP.
        </div>
      </PageContainer>
    </footer>
  );
}
