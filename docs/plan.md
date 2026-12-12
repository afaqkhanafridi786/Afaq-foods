# Afaq Foods — Implementation Plan

> **Purpose:** Step-by-step development plan for building the Afaq Foods MVP in vertical slices.  
> **Status:** Ready for Phase 1  
> **Version:** 1.0  
> **Source documents:** `PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`

---

## 1. Guiding Principles & Guardrails

1. **Build in vertical slices** following the order in `ARCHITECTURE.md` §16 so each milestone produces a working, testable slice from UI to PostgreSQL.
2. **Server-side truth for money & security:**
   - Store all money as integer paisa (`pricePaisa`, `feePaisa`, `subtotalPaisa`, `totalPaisa`) and format via a single `formatPKR()` helper.
   - Never trust client-submitted prices, totals, roles, or user IDs. Re-read product/add-on/zone records on the server at checkout.
   - Enforce `requireUser()`, `requireAdmin()`, and resource ownership checks inside every protected Server Action and query.
3. **Order-time snapshots:** Persist `productNameSnapshot`, `unitPricePaisa`, `lineTotalPaisa`, `addonNameSnapshot`, `addressSnapshot`, and customer contact snapshots so later menu edits or product deactivations never alter historical orders.
4. **Safe MVP defaults (`PRD.md` §11):**
   - Use clearly labelled sample products/prices (PKR) and demo delivery zones/fees until confirmed.
   - Mark placeholder contact/address details visibly in development.
   - Keep online payment explicitly labelled as a non-transactional simulation (`ONLINE_DEMO`)—never collect card numbers, CVVs, or wallet credentials.
   - Do not add guest checkout, customer self-cancellation, live GPS tracking, or a discount engine.

---

## 2. Prerequisites (Before Phase 1)

Verify the local environment has:
- **Writable project directory:** Note that `c:\Program Files\Projects\Afaq foods` currently denies write access (`Access is denied`). Move the project folder to a user-owned directory (e.g. `C:\Users\Asif Computer\Projects\Afaq foods`) before scaffolding.
- Node.js (current LTS) and `npm` / `pnpm`
- Local PostgreSQL instance running (or Docker Compose for local PostgreSQL)
- Git initialized in the project root

---

## 3. Phased Implementation Plan

### Phase 1: Project Scaffold & Design System Foundation
**Goal:** Bootable Next.js App Router + TypeScript + Tailwind CSS app with brand tokens, typography, and global layout shell.

- **Tasks:**
  1. Scaffold Next.js (App Router, TypeScript, Tailwind CSS, ESLint) in the repository.
  2. Organize docs (`PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `plan.md`) cleanly if moving into `docs/`, or keep root links consistent.
  3. Install core dependencies: `lucide-react`, `zod`, `@prisma/client`, `prisma` (dev), and configure Vitest + React Testing Library.
  4. Configure `.env.example` (`DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`) and `.gitignore` (ensure `.env` is ignored).
  5. Configure design tokens in Tailwind / global CSS per `DESIGN.md` §2.2–2.4:
     - Colors: `--color-brand-black` (`#171717`), `--color-brand-charcoal` (`#222222`), `--color-brand-red` (`#E53935`), `--color-brand-yellow` (`#FFC928`), `--color-page` (`#F7F7F5`), `--color-surface` (`#FFFFFF`), `--color-text` (`#202020`), `--color-muted` (`#6B7280`), `--color-border` (`#E5E7EB`), semantic status tokens (`#15803D`, `#B45309`, `#B91C1C`).
     - Fonts: `Poppins` (headings) and `Inter` (body/UI) via `next/font/google`.
  6. Build shared UI primitives (`src/components/ui/`): `PageContainer`, `PrimaryButton`, `SecondaryButton`, `StatusBadge`, `LoadingState`, `EmptyState`, `ErrorState`.
  7. Build global navigation shell (`src/components/layout/`): `SiteHeader` (desktop nav + mobile drawer toggle + cart badge), `MobileNavDrawer`, and `SiteFooter`.
  8. Create `formatPKR(paisa: number)` utility in `src/lib/utils/` and unit test it.
- **Exit Check:** `npm run dev` renders `/` with the dark header/footer, brand colors, and responsive mobile drawer; `tsc`, `lint`, and `build` pass.

---

### Phase 2: Database Schema, Migrations & Seed Data
**Goal:** PostgreSQL schema migrated via Prisma and seeded with realistic demo data.

- **Tasks:**
  1. Create `src/lib/db/prisma.ts` using the server-only Prisma Client singleton pattern.
  2. Author `prisma/schema.prisma` per `ARCHITECTURE.md` §5.1–5.2:
     - Enums: `UserRole` (`CUSTOMER`, `ADMIN`), `OrderType` (`DELIVERY`, `TAKEAWAY`, `DINE_IN`), `OrderStatus` (`PLACED`, `CONFIRMED`, `PREPARING`, `READY`, `OUT_FOR_DELIVERY`, `COMPLETED`, `CANCELLED`), `PaymentMethod` (`COD`, `ONLINE_DEMO`), `PaymentStatus` (`UNPAID`, `DEMO_PENDING`, `DEMO_SUCCESS`, `DEMO_FAILED`).
     - Models: `User`, `Address`, `Category`, `Product`, `AddOn`, `ProductAddOn` (composite unique `[productId, addOnId]`), `DeliveryZone`, `Order`, `OrderItem`, `OrderItemAddOn`.
  3. Run initial Prisma migration (`prisma migrate dev`).
  4. Write `prisma/seed.ts` (idempotent upsert):
     - 1 controlled `ADMIN` user + 1 sample `CUSTOMER` user.
     - 4 initial categories: **Burgers**, **Fries**, **Shawarma**, **Paratha Rolls**.
     - Sample products across all 4 categories with `pricePaisa`, `imageUrl` (assets under `public/images/menu/`), `isAvailable`, `isFeatured`.
     - Sample add-ons (e.g., Extra Cheese, Garlic Mayo, Jalapeños, Fries Combo) linked to selected products via `ProductAddOn`.
     - Sample Islamabad demo `DeliveryZone` records (clearly marked as demo zones/fees).
  5. Verify seed data via Prisma Studio or a quick verification query.
- **Exit Check:** Migration applies cleanly on a fresh database; `prisma db seed` populates all tables idempotently.

---

### Phase 3: Authentication, Roles & Customer Account
**Goal:** Secure registration, login/logout, role enforcement, and customer profile/address management.

- **Tasks:**
  1. Configure Auth.js (`src/lib/auth/`, `src/app/api/auth/[...nextauth]/route.ts`) with Credentials provider backed by `User` table and Argon2id (or `bcryptjs`) password hashing.
  2. Build server auth helpers (`src/lib/permissions/`):
     - `getCurrentUser()`
     - `requireUser()` (redirects to `/login` or throws unauthorized)
     - `requireAdmin()` (verifies `role === "ADMIN"`)
  3. Implement Zod schemas (`src/lib/validation/auth.ts`, `account.ts`) and Server Actions (`src/server/actions/`):
     - `registerCustomer` — always forces `role: "CUSTOMER"`, normalizes email, hashes password, rejects duplicate email.
     - `updateProfile` — authenticated user updates allowed fields (`name`, `phone`).
     - `createAddress`, `updateAddress`, `deleteAddress` — ownership-checked (`where: { id, userId }`), handles `isDefault` toggle transactionally.
  4. Build pages:
     - `/login` and `/register` (`(auth)` route group) with field-level validation, show/hide password, and safe error messages.
     - `/account`, `/account/profile`, `/account/addresses` (protected; redirect to `/login` if unauthenticated).
  5. Update `SiteHeader` to reflect signed-in user state (Account link / Admin link for admins / Sign out).
- **Exit Check:**
  - Public registration creates `CUSTOMER` only (never `ADMIN`).
  - Password hashes never appear in responses or session payloads.
  - Customer A cannot read or mutate Customer B's profile or addresses.

---

### Phase 4: Public Catalogue & Admin Catalogue Management
**Goal:** Dynamic PostgreSQL-backed menu browsing and protected admin CRUD for categories and products.

- **Tasks:**
  1. Implement public read queries (`src/server/queries/catalogue.ts`):
     - `getActiveCategories()`
     - `getAvailableProducts(categorySlug?, search?)`
     - `getFeaturedProducts()`
     - `getProductBySlug(slug)` (includes linked active add-ons)
  2. Build public menu UI:
     - `/menu` — `CategoryNav` / `CategoryChip` filter tabs, responsive `ProductGrid` (2 cols mobile, 2–3 tablet, 3–4 desktop), `ProductCard` with image fallback, PKR price, availability badge, and View/Add action.
     - `/menu/[slug]` — large image, description, base price, `ProductCustomizationForm` (checkboxes for optional add-ons with extra prices), `QuantityStepper`, live calculated item total, "Add to Cart" button (disabled when unavailable).
  3. Build Admin shell (`src/app/admin/layout.tsx` + `AdminShell`, `AdminSidebar`, `AdminPageHeader`) guarded by `requireAdmin()`.
  4. Implement Admin catalogue Server Actions (`src/server/actions/admin-catalogue.ts`) with Zod validation & `revalidatePath`:
     - `createCategory`, `updateCategory`, `deactivateCategory` (prevent deleting categories with active products).
     - `createProduct`, `updateProduct`, `deactivateProduct` (soft-deactivate via `isAvailable` rather than hard-deleting ordered items).
     - Manage `ProductAddOn` links on product create/edit.
  5. Build Admin pages:
     - `/admin` — overview summary cards from real DB counts (total orders, pending orders, products, customers).
     - `/admin/categories` — list + create/edit form + deactivate with `ConfirmDialog`.
     - `/admin/products` — responsive table/cards + `ProductForm` (name, slug, category, price in PKR converted to paisa, image URL, availability, featured flag, add-ons) + deactivate action.
- **Exit Check:** Admin edits/deactivations in `/admin/products` and `/admin/categories` immediately reflect on `/menu` and `/menu/[slug]`; non-admins are blocked from all admin pages and Server Actions.

---

### Phase 5: Shopping Cart & Server Revalidation
**Goal:** Persistent browser cart supporting customized products, quantity updates, and server-side price/availability sync.

- **Tasks:**
  1. Implement client cart store (`src/components/cart/` / `CartProvider` backed by `localStorage`):
     - Store only `{ productId, addOnIds, quantity }` (plus cached display metadata that is never trusted at checkout).
     - Treat the same product with different `addOnIds` as separate cart lines.
     - Enforce positive integer quantities up to a reasonable max (e.g., 1–50).
  2. Implement `validateCartForCheckout` server action/query:
     - Reads current DB prices, `isAvailable`, and `ProductAddOn` links for all cart lines.
     - Flags any unavailable product/add-on or price change so the UI can notify the customer and refresh line totals.
  3. Build `/cart` page:
     - `CartLineItem` (image, name, selected add-ons, `QuantityStepper`, line total, remove button).
     - `OrderSummary` (subtotal, Continue Shopping, Proceed to Checkout).
     - Empty-cart state with CTA back to `/menu`.
     - Redirect/prompt to `/login` if unauthenticated when proceeding to checkout.
- **Exit Check:** Cart persists across page reloads, handles multiple customization variants of the same product, and accurately detects stale prices/unavailable items.

---

### Phase 6: Checkout, Pricing Integrity & Payment Flows
**Goal:** Authenticated 3-mode checkout (Delivery, Takeaway, Dine-in) with transactional order creation and demo online payment.

- **Tasks:**
  1. Implement pricing & delivery service (`src/server/services/pricing.ts`):
     - `calculateOrderTotals(items, deliveryZoneId?)` using integer paisa arithmetic.
     - `getDeliveryQuote(sector)` checking active `DeliveryZone` records.
  2. Implement `createOrder` Server Action + transactional Order Service (`src/server/services/orders.ts`):
     - Require authenticated user (`requireUser()`).
     - Validate payload with Zod based on `orderType` (`DELIVERY`, `TAKEAWAY`, `DINE_IN`).
     - Re-fetch products, add-ons, and delivery zone inside `prisma.$transaction`.
     - Reject unavailable products/add-ons, invalid quantities, or out-of-zone delivery addresses.
     - Compute `subtotalPaisa`, `deliveryFeePaisa`, and `totalPaisa` on the server.
     - Generate unique human-readable `orderNumber` (e.g., `AF-YYYYMMDD-XXXX`).
     - Create `Order`, `OrderItem` (with snapshots), and `OrderItemAddOn` (with snapshots) atomically.
     - For `ONLINE_DEMO`, record simulated `paymentStatus` (`DEMO_SUCCESS` / `DEMO_PENDING`) without collecting any card/wallet credentials.
  3. Build `/checkout` page (single-column mobile, two-column form + summary on desktop):
     - `OrderTypeSelector` (Home Delivery / Takeaway / Dine-in) showing only relevant fields per type.
     - Delivery: `AddressSelector` (saved addresses + inline new address) + phone + zone/fee feedback (blocks submit if out-of-zone).
     - Takeaway: contact name/phone + pickup instructions notice.
     - Dine-in: contact name/phone + optional note (no invented table inventory).
     - `PaymentMethodSelector`: `COD` vs `Online Payment (Demo)` with explicit *"Demo only — no money will be charged"* notice and zero card-input fields.
     - Pending/disabled submit state to prevent duplicate submissions; clear cart **only** after server confirms order creation; redirect to `/orders/[orderNumber]`.
- **Exit Check:**
  - Tampering with client-side prices/totals has zero effect on stored `Order` totals.
  - Failed checkout creates no partial DB rows and leaves the cart intact.
  - All three order types and both payment methods work end-to-end.

---

### Phase 7: Order History, Status Tracking & Admin Order/Customer Management
**Goal:** Customer order tracking and admin fulfillment workflow with strict status transitions.

- **Tasks:**
  1. Implement Order Status State Machine (`src/lib/orders/status.ts`):
     - Delivery: `PLACED → CONFIRMED → PREPARING → READY → OUT_FOR_DELIVERY → COMPLETED`
     - Takeaway / Dine-in: `PLACED → CONFIRMED → PREPARING → READY → COMPLETED`
     - Admin-only `CANCELLED` transition from non-terminal states (if enabled).
     - Reject invalid jumps (e.g., `PLACED → COMPLETED` or `OUT_FOR_DELIVERY` on Takeaway).
  2. Implement Customer order queries (`getMyOrders`, `getMyOrderByNumber` with strict `userId` ownership check).
  3. Build Customer order pages:
     - `/orders` — list of `OrderCard`s with reference, date, order type, total, and `StatusBadge`.
     - `/orders/[orderNumber]` — full itemized snapshot breakdown, fulfillment details, payment method/demo status, and `OrderStatusTimeline` with human-readable labels.
  4. Implement Admin order & customer queries/actions:
     - `listAdminOrders` (with status filter), `getAdminOrder`, `updateOrderStatus` (validates role + state machine transition).
     - `listAdminCustomers` (returns only `id`, `name`, `email`, `phone`, `createdAt`, order count—never `passwordHash`).
  5. Build Admin pages:
     - `/admin/orders` and `/admin/orders/[orderNumber]` — filterable order list + detail view + `OrderStatusControl` offering only valid next states.
     - `/admin/customers` — customer directory table/cards.
- **Exit Check:**
  - Customer cannot view another customer's `/orders/[orderNumber]`.
  - Editing or deactivating a product in `/admin/products` leaves existing order snapshots unchanged.
  - Admin status updates obey the order-type state machine and appear on the customer's order detail page.

---

### Phase 8: Content Pages, Polish, Accessibility & Visual QA
**Goal:** Complete public brand pages and verify responsive design, states, and accessibility.

- **Tasks:**
  1. Build remaining public pages (`src/app/(store)/`):
     - `/` (Home): Hero ("Big Taste. Good Price." + Explore Menu CTA + food imagery), Category shortcuts, Featured/Popular picks from DB, Brand promise, How ordering works (3 steps), Offers preview.
     - `/about`: Brand story and freshness positioning (no unverified factual claims).
     - `/offers`: Static/admin-authored promotional cards (no discount engine implied).
     - `/contact`: Confirmed or clearly marked placeholder Islamabad contact/hours details.
     - `/privacy` and `/terms`: Draft project legal pages with appropriate MVP disclaimer.
  2. Run Visual & Accessibility QA against `DESIGN.md` §8 & §10:
     - Keyboard navigation and visible focus rings on dark and light surfaces.
     - Meaningful `alt` text on food images + fallback image handling.
     - Check mobile (375 px), tablet (768 px), and desktop (1280 px) for zero horizontal overflow and comfortable touch targets (≥44 px).
- **Exit Check:** Every route in `PRD.md` §6 is implemented, linked, and responsive with proper loading/empty/error states.

---

### Phase 9: Automated Testing, Quality Gates & Demo Walkthrough
**Goal:** Verify all acceptance criteria and prepare for demonstration.

- **Tasks:**
  1. **Unit tests (Vitest):**
     - `formatPKR()` and paisa arithmetic (quantities + add-ons + delivery fee).
     - Delivery zone fee lookup & out-of-zone rejection.
     - Order status transition rules per `OrderType`.
     - Zod schemas (auth, product, cart, checkout).
  2. **Integration tests:**
     - Registration creates `CUSTOMER` with hashed password; cannot assign `ADMIN`.
     - Ownership isolation (Customer A vs Customer B addresses/orders).
     - Admin role enforcement on catalogue & order mutations.
     - Transactional `createOrder` ignores client prices, snapshots items, and rolls back on failure.
  3. **End-to-end tests (Playwright or scripted walkthrough):**
     - All 7 journeys in `ARCHITECTURE.md` §12 (Delivery COD, Takeaway, Dine-in, Admin product edit, Admin non-delivery flow, Admin delivery flow, Online-payment demo notice).
  4. **Final Quality Gates:**
     - TypeScript typecheck (`tsc --noEmit`)
     - ESLint (`npm run lint`)
     - Full test suite (`npm test`)
     - Production build (`npm run build`)
     - Complete `PRD.md` §10 & `DESIGN.md` §10 checklists.

---

## 4. Open Decisions Tracker (`PRD.md` §11)

| Decision | MVP Default Used | Resolve Before |
|---|---|---|
| Final menu items & exact PKR prices | Seeded sample Burgers, Fries, Shawarma, Paratha Rolls | Phase 2 / Demo data freeze |
| Restaurant address, phone & hours | Clearly marked development placeholders | Phase 8 (`/contact`, footer) |
| Islamabad delivery zones & fees | Seeded demo zones/fees | Phase 6 (Delivery checkout) |
| Dine-in table handling | Optional note field; no table inventory | Phase 6 (Dine-in checkout) |
| Product images | Local static assets in `public/images/menu/` + fallback | Phase 4 (Catalogue) |
| Brand logo & hero photography | Wordmark + legally usable prototype food photos | Phase 8 (Home & Header) |
