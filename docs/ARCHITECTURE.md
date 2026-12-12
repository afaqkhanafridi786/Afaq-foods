# Afaq Foods — System Architecture and Technical Design

> **Purpose:** Describe the technical structure, data model, server operations, security boundaries, and implementation conventions for the Afaq Foods MVP.
>
> **Architecture:** Full-stack TypeScript with Next.js App Router, PostgreSQL, and Prisma  
> **Status:** Implementation baseline  
> **Version:** 1.0  
> **Related documents:** `PRD.md`, `DESIGN.md`, `plan.md`

---

## 1. Architecture Overview

Afaq Foods will be a single Next.js application. It will render customer and admin pages, handle authenticated server operations, validate requests, and access PostgreSQL through Prisma.

### 1.1 Selected stack

| Layer | Technology | Responsibility |
|---|---|---|
| Framework | Next.js App Router | Routing, rendering, server-side operations |
| Language | TypeScript | Frontend and backend application code |
| UI styling | Tailwind CSS | Responsive styling and design tokens |
| Server operations | Server Actions and Route Handlers where needed | Mutations and API-style requests |
| Database | PostgreSQL | Persistent application data |
| ORM | Prisma | Schema, migrations, typed data access, seed script |
| Authentication | Auth.js | Sessions and authentication integration |
| Validation | Zod (recommended implementation dependency) | Runtime validation of untrusted input |
| Icons | Lucide React | Interface icons |
| Testing | Vitest + React Testing Library; Playwright for key end-to-end flows (recommended) | Unit, component, and browser testing |

Use compatible stable releases at project setup. Do not pin framework/library versions in this document; confirm the current compatible versions when scaffolding the repository.

### 1.2 High-level request flow

```mermaid
flowchart TD
    Browser[Customer or Admin Browser] --> Next[Next.js App Router]
    Next --> UI[Server Components and Client Components]
    UI --> Actions[Server Actions / Route Handlers]
    Actions --> Auth[Auth.js Session and Role Checks]
    Actions --> Validate[Zod Input Validation]
    Validate --> Services[Server-side Business Services]
    Services --> Prisma[Prisma Client]
    Prisma --> DB[(PostgreSQL)]
    DB --> Prisma
    Prisma --> Services
    Services --> Actions
    Actions --> UI
```

### 1.3 Core architecture rules

1. Use the Next.js App Router.
2. Use Server Components by default. Add Client Components only for interactivity, browser state, or client-only APIs.
3. Keep Prisma and database credentials in server-only modules. Never import database code into a Client Component.
4. Put business rules in server-side service functions, not inside page components.
5. Use Server Actions for mutations initiated by the Next.js UI. Use Route Handlers only where an HTTP endpoint is needed (for example, Auth.js handlers or a future external integration). Do not implement the same mutation twice.
6. Validate every external input on the server, even if the browser also validates it.
7. Authenticate and authorize every protected server action/query. Hiding a page or button is not security.
8. Recalculate all monetary values from database records on the server.
9. Save order-time snapshots so later menu changes do not rewrite order history.
10. Keep online payment entirely simulated in the MVP.

## 2. Suggested Repository Structure

```text
afaq-foods/
├── docs/
│   ├── PRD.md
│   ├── DESIGN.md
│   └── ARCHITECTURE.md
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
├── public/
│   ├── images/
│   │   ├── menu/
│   │   └── branding/
│   └── logo/
├── src/
│   ├── app/
│   │   ├── (store)/
│   │   │   ├── page.tsx
│   │   │   ├── menu/
│   │   │   ├── about/
│   │   │   ├── offers/
│   │   │   ├── contact/
│   │   │   ├── cart/
│   │   │   ├── checkout/
│   │   │   ├── orders/
│   │   │   └── account/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── admin/
│   │   │   ├── page.tsx
│   │   │   ├── products/
│   │   │   ├── categories/
│   │   │   ├── orders/
│   │   │   └── customers/
│   │   └── api/
│   │       └── auth/[...nextauth]/route.ts
│   ├── components/
│   │   ├── layout/
│   │   ├── navigation/
│   │   ├── ui/
│   │   ├── menu/
│   │   ├── cart/
│   │   ├── checkout/
│   │   └── admin/
│   ├── lib/
│   │   ├── auth/
│   │   ├── db/
│   │   ├── validation/
│   │   ├── permissions/
│   │   ├── pricing/
│   │   └── utils/
│   ├── server/
│   │   ├── actions/
│   │   ├── queries/
│   │   └── services/
│   └── types/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

This structure is a guide. Create folders when there is code to put in them; do not create empty abstraction layers prematurely.

## 3. Application Layers and Responsibilities

### 3.1 Presentation layer

- Next.js pages/layouts compose the customer and admin screens.
- Server Components fetch read-only data through server query functions.
- Client Components handle cart interactions, interactive forms, dialogs, and local UI state.
- Components must not query Prisma directly.

### 3.2 Server action / route layer

- Receives data from forms or UI actions.
- Gets the current user/session where required.
- Validates data with Zod schemas.
- Calls an appropriate business service.
- Returns a typed success/error result or redirects/revalidates the relevant path.
- Never trusts a role, price, customer ID, or total sent by the browser.

### 3.3 Service layer

Contains business rules such as:

- User registration and profile updates.
- Product/category management.
- Product customization eligibility.
- Cart validation and price calculations.
- Delivery-zone fee calculations.
- Order creation and snapshots.
- Order status transition validation.
- Customer ownership and admin permission checks.

### 3.4 Data access layer

- Prisma Client is instantiated once in a server-only module using the recommended development singleton pattern.
- Query functions return only the fields needed by the caller.
- Database operations that must succeed together are wrapped in a Prisma transaction.
- Avoid sending password hashes, internal auth fields, or unnecessary customer data to the browser.

## 4. Authentication and Authorization

### 4.1 Authentication approach

Use Auth.js for sessions and authentication. For the initial MVP, the simplest planned approach is credentials-based registration/login backed by the `User` table:

1. Registration server action validates name/email/phone/password.
2. Password is hashed with a modern password-hashing library (Argon2id preferred, or a maintained bcrypt implementation if setup constraints require it).
3. User row is created with role `CUSTOMER`.
4. Login verifies the submitted password against the stored hash.
5. Auth.js creates and manages the session.
6. Server code reads the session and resolves user ID and role.

Confirm the current Auth.js configuration pattern for the selected Next.js version during setup. Do not store plain-text passwords. Keep the password hash out of session payloads and client responses.

### 4.2 Roles

Use a small role enum:

```ts
enum UserRole {
  CUSTOMER
  ADMIN
}
```

Only a controlled seed/setup operation may create the initial administrator. Public registration must always set `CUSTOMER` on the server. Do not accept `role` from a public form.

### 4.3 Authorization requirements

- `requireUser()` — returns current authenticated user or rejects/redirects.
- `requireAdmin()` — returns admin user or rejects access.
- Ownership check — queries for a customer-specific resource using both the resource ID and current user's ID.
- Run authorization in every server action/service that exposes protected data or performs protected writes.
- Middleware may improve navigation/redirect behavior but is not a replacement for authorization in the server operation.

## 5. Database Design

The model below is the recommended MVP schema. Exact Prisma syntax and relation names can be tuned while implementing, but preserve the business rules and relationships.

### 5.1 Entity relationship overview

```mermaid
erDiagram
    USER ||--o{ ADDRESS : owns
    USER ||--o{ ORDER : places
    CATEGORY ||--o{ PRODUCT : contains
    PRODUCT ||--o{ PRODUCT_ADDON : offers
    ADDON ||--o{ PRODUCT_ADDON : available_for
    ORDER ||--|{ ORDER_ITEM : contains
    ORDER_ITEM ||--o{ ORDER_ITEM_ADDON : snapshots
    DELIVERY_ZONE ||--o{ ORDER : serves

    USER {
      string id PK
      string name
      string email UK
      string phone
      string passwordHash
      enum role
      datetime createdAt
      datetime updatedAt
    }
    ADDRESS {
      string id PK
      string userId FK
      string label
      string line1
      string line2
      string sector
      string city
      string notes
      boolean isDefault
    }
    CATEGORY {
      string id PK
      string name UK
      string slug UK
      string description
      boolean isActive
      int sortOrder
    }
    PRODUCT {
      string id PK
      string categoryId FK
      string name
      string slug UK
      string description
      int pricePaisa
      string imageUrl
      boolean isAvailable
      boolean isFeatured
    }
    ADDON {
      string id PK
      string name
      string description
      int pricePaisa
      boolean isAvailable
    }
    PRODUCT_ADDON {
      string productId FK
      string addonId FK
    }
    DELIVERY_ZONE {
      string id PK
      string name
      string sectorList
      int feePaisa
      boolean isActive
    }
    ORDER {
      string id PK
      string orderNumber UK
      string userId FK
      string deliveryZoneId FK
      enum orderType
      enum status
      enum paymentMethod
      enum paymentStatus
      int subtotalPaisa
      int deliveryFeePaisa
      int totalPaisa
      string customerName
      string customerPhone
      string addressSnapshot
      string fulfillmentNote
      datetime createdAt
    }
    ORDER_ITEM {
      string id PK
      string orderId FK
      string productId
      string productNameSnapshot
      int quantity
      int unitPricePaisa
      int lineTotalPaisa
    }
    ORDER_ITEM_ADDON {
      string id PK
      string orderItemId FK
      string addonNameSnapshot
      int unitPricePaisa
      int quantity
    }
```

### 5.2 Recommended models

#### User

- `id`
- `name`
- `email` (unique, normalized)
- `phone` (optional initially; required at checkout if needed)
- `passwordHash` (nullable only if a future auth method requires it)
- `role` (`CUSTOMER` or `ADMIN`)
- timestamps
- relations: addresses, orders

#### Address

- `id`, `userId`
- `label` (e.g. Home/Hostel/Office)
- `line1`, optional `line2`
- `sector`, `city`, optional delivery notes
- `isDefault`
- timestamps

#### Category

- `id`, `name`, unique `slug`, optional description
- `isActive`, `sortOrder`
- relation to products

#### Product

- `id`, `categoryId`
- `name`, unique `slug`, `description`
- `pricePaisa` (integer)
- `imageUrl` (or local public path)
- `isAvailable`, optional `isFeatured`
- timestamps
- relations to add-ons and order items

#### AddOn

- `id`, `name`, optional description
- `pricePaisa`
- `isAvailable`
- relation to products through `ProductAddOn`

#### ProductAddOn

Join model linking a product to an add-on. Use a composite unique key over `productId` and `addOnId`.

#### DeliveryZone

- `id`, `name`
- configured sector list or other simple matching field
- `feePaisa`
- `isActive`

For the MVP, delivery zones may be seeded/configured in the database without a full admin zone-management screen. Use clearly identified demo zones/fees until actual service coverage is confirmed. Do not claim that a sample zone represents actual delivery availability.

#### Order

- `id`, unique human-readable `orderNumber`
- `userId`
- `orderType` (`DELIVERY`, `TAKEAWAY`, `DINE_IN`)
- `status` enum
- `paymentMethod` (`COD`, `ONLINE_DEMO`)
- `paymentStatus` (e.g. `UNPAID`, `DEMO_PENDING`, `DEMO_SUCCESS`, `DEMO_FAILED`)
- `subtotalPaisa`, `deliveryFeePaisa`, `totalPaisa`
- customer name and phone snapshots
- delivery address snapshot for delivery orders
- optional fulfillment note
- optional deliveryZoneId
- timestamps
- relation to order items

#### OrderItem

- `id`, `orderId`
- optional `productId` reference (nullable or not relied on for history)
- `productNameSnapshot`
- `quantity`
- `unitPricePaisa`
- `lineTotalPaisa`
- relation to order add-on snapshots

#### OrderItemAddOn

- `id`, `orderItemId`
- `addonNameSnapshot`
- `unitPricePaisa`
- quantity (usually 1 per selected add-on; model it explicitly if add-on quantity is supported)

**Important snapshot rule:** Product/add-on snapshots are the source of truth for order history. Historical order details must remain renderable even if a product, category, or add-on is renamed or deactivated.

### 5.3 Money representation

- Use integer paisa values in storage and calculations, for example `Rs. 450.00` = `45000` paisa.
- If the project uses whole-rupee prices, still store as paisa for predictable future extension.
- Centralize formatting in a `formatPKR()` utility.
- Never use binary floating-point arithmetic to add item or delivery prices.

### 5.4 Cart persistence

**MVP decision:** Keep the active cart in browser local storage (or a small client-side store persisted to local storage) to avoid introducing a cart database workflow before ordering is proven.

Cart entries should contain only identifiers, selected add-on identifiers, and quantities. They must not be treated as trusted price data. The server re-fetches product/add-on prices and availability at checkout.

After order success, clear the cart. If the customer changes devices, the current local cart will not follow them; cross-device cart persistence can be added later.

### 5.5 Delete and history behavior

- Prefer `isActive` / `isAvailable` deactivation over hard deletion for products referenced by orders.
- Do not cascade-delete order items or order snapshots when a catalogue product is deleted/deactivated.
- Prevent deleting a category that still has products unless products are reassigned or deactivated safely.

## 6. Core Server Operations

Use Server Actions for UI-originated mutations. The names below are logical operation names, not a requirement to expose each as a REST endpoint.

### 6.1 Authentication and profile

| Operation | Access | Purpose |
|---|---|---|
| `registerCustomer` | Public | Validate and create a CUSTOMER account |
| `login` / Auth.js handler | Public | Establish a session |
| `updateProfile` | Customer | Update the current user's allowed profile fields |
| `createAddress` | Customer | Add an address owned by current user |
| `updateAddress` | Owner | Update an address after ownership check |
| `deleteAddress` | Owner | Delete an address after ownership check |

### 6.2 Public catalogue

| Operation | Access | Purpose |
|---|---|---|
| `getActiveCategories` | Public | Return active categories |
| `getAvailableProducts` | Public | Return available products and public fields |
| `getProductBySlug` | Public | Return product detail and available add-ons |

### 6.3 Admin catalogue

| Operation | Access | Purpose |
|---|---|---|
| `createProduct` | Admin | Validate and create product |
| `updateProduct` | Admin | Update editable product fields and add-on links |
| `deactivateProduct` | Admin | Mark a product unavailable/inactive safely |
| `createCategory` | Admin | Create a category |
| `updateCategory` | Admin | Edit a category |
| `deactivateCategory` | Admin | Deactivate category or reject if active products remain |
| `listAdminCustomers` | Admin | Return limited customer records |

### 6.4 Cart and checkout

| Operation | Access | Purpose |
|---|---|---|
| `validateCartForCheckout` | Customer | Verify product IDs, add-ons, quantities, and current prices |
| `getDeliveryQuote` | Customer | Check zone eligibility and calculate fee |
| `createOrder` | Customer | Revalidate cart, calculate total, snapshot items, and create order transactionally |

### 6.5 Order management

| Operation | Access | Purpose |
|---|---|---|
| `getMyOrders` | Customer | Return only the current user's orders |
| `getMyOrderByNumber` | Customer/owner | Return order if it belongs to current user |
| `listAdminOrders` | Admin | List and filter orders |
| `getAdminOrder` | Admin | View full fulfillment details needed to process order |
| `updateOrderStatus` | Admin | Validate transition and persist a status change |

**Route Handler use:** Reserve `/api` Route Handlers for Auth.js integration or capabilities that need a stable HTTP API. Do not create REST endpoints for every internal UI action solely for formality.

## 7. Order and Checkout Processing

### 7.1 Order creation sequence

```mermaid
sequenceDiagram
    actor Customer
    participant UI as Checkout UI
    participant Server as Server Action
    participant Auth as Auth/Permissions
    participant Service as Order Service
    participant DB as PostgreSQL via Prisma

    Customer->>UI: Submit order
    UI->>Server: Order type, fulfillment details, cart IDs/options
    Server->>Auth: Verify session and CUSTOMER role
    Auth-->>Server: Current user
    Server->>Service: Validate checkout payload
    Service->>DB: Read products, add-ons, prices, availability, zone
    DB-->>Service: Current trusted records
    Service->>Service: Calculate subtotal, fees, total
    Service->>DB: Create Order + snapshots in transaction
    DB-->>Service: Saved order
    Service-->>Server: Order confirmation data
    Server-->>UI: Success / order reference
    UI-->>Customer: Confirmation page; clear cart
```

### 7.2 Server-side total calculation

For each cart line:

`lineTotal = quantity × (current product price + sum of selected add-on prices)`

Then:

`subtotal = sum(line totals)`

`total = subtotal + applicable delivery fee`

Rules:

- The browser submits IDs, quantities, selected add-on IDs, and fulfillment details only.
- The server queries current product/add-on prices and relationships.
- The server rejects unavailable products, invalid add-ons, invalid quantities, and unavailable delivery zones.
- The server creates the order and snapshot rows in one transaction.
- The cart clears only after the server confirms order creation.

### 7.3 Fulfillment-specific validation

**Delivery:** require address fields, contact phone, and a matching active delivery zone; apply fee from the zone record.

**Takeaway:** require contact name/phone; no pickup-time selection in MVP; show order reference and status.

**Dine-in:** require contact name/phone; accept an optional note; do not require a table ID until a real table workflow is decided.

### 7.4 Payment mockup

- `COD` means payment is due on delivery/collection according to the restaurant's chosen process.
- `ONLINE_DEMO` opens a simulation state only.
- Do not render a real card or wallet credential form.
- A demo success/failure state may update a `paymentStatus` field, but must be explicitly marked as simulated.
- No external payment API, webhook, or financial transaction is used.

## 8. Order Status State Machine

Allowed status values:

```ts
type OrderStatus =
  | "PLACED"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "OUT_FOR_DELIVERY"
  | "COMPLETED"
  | "CANCELLED";
```

Recommended transitions:

| Order type | Allowed path |
|---|---|
| Delivery | PLACED → CONFIRMED → PREPARING → READY → OUT_FOR_DELIVERY → COMPLETED |
| Takeaway | PLACED → CONFIRMED → PREPARING → READY → COMPLETED |
| Dine-in | PLACED → CONFIRMED → PREPARING → READY → COMPLETED |

- Only admin can update status in MVP.
- Server checks both role and transition validity.
- `CANCELLED` is an admin-only terminal state if the cancellation feature is enabled; it is not a customer self-cancel option.
- Do not allow arbitrary jumps such as `PLACED → COMPLETED` unless a deliberate admin override is added.
- Customer sees a simplified human-readable label/timeline, not raw internal codes.

## 9. Validation and Error Handling

Use Zod schemas at server boundaries for:

- Registration/login payloads.
- Profile/address updates.
- Product/category create and update forms.
- Product add-on relationships.
- Cart items and quantities.
- Checkout/order payloads.
- Order status updates.

Error-handling principles:

- Return safe, actionable validation errors.
- Do not send database stack traces or secret values to the browser.
- Distinguish unauthenticated, unauthorized, not found, invalid input, and business-rule failures.
- Handle stale cart data (price changed/product unavailable/add-on unavailable) with a message and refreshed cart data.
- Use database transactions for order creation and other multi-record operations requiring consistency.

## 10. Security and Privacy Design

1. **Passwords:** Hash using Argon2id or a maintained alternative; never store plaintext.
2. **Sessions:** Keep Auth.js session configuration secure; use secure cookies in production.
3. **Secrets:** Store database URL, auth secret, and other credentials in environment variables. Commit `.env.example` only with placeholders.
4. **Roles:** Public registration always creates `CUSTOMER`; admin account is provisioned through a secure seed/setup process.
5. **Ownership:** Include current user ID in every customer-specific query/mutation.
6. **Admin access:** Check role inside every admin server action/service, not just page layout or middleware.
7. **Input validation:** Validate all external values on the server; constrain strings, IDs, quantities, and numeric ranges.
8. **Price integrity:** Ignore client-supplied prices and totals; query and calculate from database values.
9. **Sensitive fields:** Never return password hashes, auth tokens, or unnecessary personal fields to clients.
10. **Payment scope:** Never collect card, wallet, or banking secrets in the mockup.
11. **Abuse controls:** Add basic rate limiting to registration/login if practical for the deployment environment.
12. **Audit context:** Record timestamps and admin actor IDs for important order status changes if useful; this can be a simple status history table or order update metadata.

## 11. Caching and Data Revalidation

- Public catalogue pages may use caching/revalidation where compatible with the desired freshness.
- After admin product/category mutation, revalidate the relevant menu/product paths so customer views reflect changes.
- Customer-specific account and order pages must not be shared-cached across users.
- Never cache private responses in a way that can leak one customer's data to another.
- Keep cache behavior simple initially; correctness and user privacy take priority over aggressive optimization.

## 12. Testing Strategy

Testing guidance is included here so a separate testing document is not required for the MVP.

### Unit tests

- Price calculation with quantities and add-ons.
- Delivery fee calculation for a valid/invalid zone.
- Order status transition rules by order type.
- Validation schemas for registration, product, cart, and checkout data.

### Integration tests

- Registration creates a CUSTOMER account with a password hash.
- Public registration cannot create ADMIN.
- Customer A cannot retrieve Customer B's address or order.
- Non-admin cannot create/edit/deactivate catalogue items or update order status.
- Admin product changes persist and are visible to public queries.
- Order creation snapshots prices and selected add-ons.
- Client-supplied total/price is ignored.
- Failed order transaction creates no partial order.

### End-to-end test journeys

1. Visitor registers, logs in, browses menu, adds a burger with an add-on, and checks out for delivery using COD.
2. Customer places a takeaway order and sees it in My Orders.
3. Customer places a dine-in order and sees the dine-in order details.
4. Admin edits a product and confirms the customer menu reflects the change.
5. Admin confirms, prepares, and completes a non-delivery order; customer sees the updated status.
6. Admin processes a delivery order through `OUT_FOR_DELIVERY` to `COMPLETED`.
7. Online-payment demo shows an explicit demo notice and collects no sensitive payment credentials.

### Quality gates

Before a milestone is considered complete, run:

- TypeScript type check.
- ESLint/lint command.
- Relevant automated tests.
- Production build.
- Manual test of the affected customer/admin flow.

## 13. Environment and Local Development

### 13.1 Environment variables

Use `.env.example` to document required values without real secrets. Expected variables include:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/afaq_foods?schema=public"
AUTH_SECRET="replace-with-a-long-random-secret"
AUTH_URL="http://localhost:3000"
```

Use the exact variable names required by the installed Auth.js configuration; adjust this template during scaffolding. Never commit a real `.env` file.

### 13.2 Local setup sequence

1. Install the supported Node.js version and chosen package manager.
2. Create the Next.js TypeScript App Router application.
3. Add Tailwind CSS and the selected UI dependencies.
4. Configure a local PostgreSQL database.
5. Configure Prisma and `DATABASE_URL`.
6. Create the initial Prisma schema and run the first migration.
7. Add a seed script with sample categories/products/add-ons and a controlled admin setup.
8. Configure Auth.js and session handling.
9. Run the development server and verify public pages and database access.

Exact commands belong in the project's `README.md` once the framework/package versions are selected. Do not hard-code stale commands in this architecture document.

### 13.3 Database workflow

- Use Prisma migrations for schema changes.
- Commit migration files to Git.
- Keep seed data separate from migrations.
- Seed clearly labelled sample products and demo delivery zones until real data is supplied.
- Avoid committing production customer data or database dumps.

## 14. Deployment Approach

Deployment provider is not yet selected. The MVP requires:

- A hosting platform that supports the chosen Next.js server features.
- A managed PostgreSQL database or a properly maintained PostgreSQL server.
- Production environment variables for database and auth secrets.
- A reliable location for product image assets.
- HTTPS in production.
- Production database migrations run as part of a controlled release process.
- A smoke test after deployment: login, browse menu, test checkout in demo/COD mode, admin update, and customer order status.

For the first university demonstration, local development is sufficient. Do not spend time on production hosting until the core local flows pass.

## 15. Technical Decisions and Deferred Work

| Topic | MVP decision | Deferred option |
|---|---|---|
| App framework | Next.js App Router | Separate backend only if needed later |
| Language | TypeScript across frontend/server | None planned |
| Database access | Prisma + PostgreSQL | Direct SQL only for exceptional optimized queries |
| Auth | Auth.js with credentials-based account flow as initial plan | OAuth/social login later |
| Validation | Zod at server boundaries | Shared contract generation if an external client is added |
| Cart | Browser local storage | Persisted cross-device cart |
| Product images | Static assets/image URL reference | Dedicated upload/object storage service |
| Delivery zones | Seeded/configured DB records, no complex zone admin UI | Admin delivery-zone management/map polygons |
| Payments | COD + online-payment mockup | Real payment provider |
| Tracking | Basic status timeline | Rider assignment and live GPS |
| Offers | Static/admin-authored promotional content | Coupon/discount engine |
| Notifications | On-site order status | Email/SMS/WhatsApp |
| Analytics | Simple database-backed counts only if useful | Advanced dashboards and reports |

## 16. Implementation Order and Architecture Exit Checks

Build vertical slices in this order:

1. **Scaffold:** Next.js, TypeScript, Tailwind, linting, formatting, Git.
2. **Database:** PostgreSQL, Prisma, initial models, migration, seed.
3. **Auth and roles:** registration/login, customer profile, admin provisioning, access helpers.
4. **Catalogue:** public menu queries, product/category admin management, add-ons.
5. **Cart:** local persisted state, quantity controls, server revalidation helpers.
6. **Checkout:** delivery/takeaway/dine-in validation, pricing, COD/demo method, transactional order creation.
7. **Orders:** customer order history/details, admin order list/status transitions.
8. **Content and polish:** Home/About/Offers/Contact/legal pages, responsive states, accessibility.
9. **Verification:** unit/integration/e2e checks, typecheck, lint, production build, demo walkthrough.

### Architecture is implementation-ready when

- The initial project structure and stack are selected.
- The Prisma data model is agreed and migrated.
- Auth session and role retrieval are defined.
- Server-side ownership/admin checks are reusable.
- Pricing and order snapshot rules are implemented in one service path.
- Order status transitions are centrally validated.
- No server-only secret or database module is imported into browser code.
- The complete sample order flow passes from browser to PostgreSQL and back.

---

**Architecture note:** This document is the technical source of truth for the MVP. When a technical decision changes, update this document and the related setup/build steps in `plan.md`.
