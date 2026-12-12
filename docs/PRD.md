# Afaq Foods — Product Requirements Document (PRD)

> **Purpose:** Define the product scope, user needs, functional behavior, and acceptance criteria for the Afaq Foods MVP.
>
> **Project:** Afaq Foods — single-brand fast-food restaurant website  
> **Market:** Islamabad, Pakistan  
> **Status:** Implementation baseline  
> **Version:** 1.0  
> **Related documents:** `idea.md`, `plan.md`, `DESIGN.md`, `ARCHITECTURE.md`

---

## 1. Product Summary

Afaq Foods is a responsive website for an original, budget-friendly fast-food brand serving customers in Islamabad. Customers can browse a restaurant menu, register or log in, customize selected products, add food to a cart, and place dine-in, takeaway, or home-delivery orders. Customers can see their order history and basic status updates. An administrator can manage the menu, categories, customer records, and incoming orders.

The website is a university/portfolio MVP. Core ordering and administration must work with PostgreSQL. Online payment is a clearly labelled demonstration only; no real transaction or card information is collected. Live rider location is not part of the MVP.

### Product positioning

- **Brand:** Afaq Foods
- **Tagline direction:** “Fresh. Hot. Delicious.” (placeholder until brand assets are approved)
- **Food categories:** Burgers, fries, shawarma, and paratha rolls
- **Market:** Islamabad, Pakistan
- **Audience:** Students, families, office workers, and other local customers
- **Price positioning:** Budget-friendly
- **Differentiator:** Fresh ingredients and taste, supported by a promise of freshly prepared food, daily ingredient preparation, and homemade sauces. Only publish these as factual claims if the operating business can consistently meet them.

## 2. Goals and Success Measures

### 2.1 Goals

1. Deliver a complete, responsive restaurant ordering experience for desktop and mobile.
2. Demonstrate a real full-stack TypeScript application connected to PostgreSQL.
3. Allow an administrator to maintain the food catalogue without editing application code.
4. Support the full order lifecycle from customer checkout to admin status update.
5. Keep the implementation achievable for a university project by deferring real payment processing, GPS tracking, and advanced business features.

### 2.2 MVP success measures

The MVP is successful when a demonstration can show all of the following:

- A new customer can register, log in, and log out.
- A visitor can browse the site and menu without logging in.
- A customer must be authenticated before submitting an order.
- Products and categories are loaded from PostgreSQL.
- An admin can add, edit, deactivate, and manage products and categories.
- Selected products support priced add-ons/customizations.
- Cart quantities and totals are correct.
- A customer can submit delivery, takeaway, and dine-in orders through their respective checkout flows.
- COD and a non-transactional online-payment demo are available.
- Orders are saved and customers can view only their own orders.
- Admins can view orders and update their statuses.
- Customer/admin authorization is enforced on the server.
- Key pages work on mobile, tablet, and desktop.

## 3. Users and Roles

### 3.1 Visitor

A person who has not signed in.

**Can:**
- View the home, about, menu, offers, and contact pages.
- Browse categories, products, product details, prices, and availability.
- Register or sign in.

**Cannot:**
- Submit an order before signing in.
- Access account or admin data.

### 3.2 Customer

A registered user with the `CUSTOMER` role.

**Can:**
- Sign in and out.
- Manage their own basic profile and saved delivery addresses.
- Add available products and permitted add-ons to their cart.
- Place delivery, takeaway, and dine-in orders.
- Choose COD or the online-payment demo.
- View their own current and previous orders and order statuses.

**Cannot:**
- View or edit another customer's information or orders.
- Access admin routes or admin operations.
- Change product prices, availability, or order status.

### 3.3 Administrator

A trusted user with the `ADMIN` role.

**Can:**
- Access the protected admin dashboard.
- Create, edit, and deactivate/delete products.
- Create, edit, and manage categories.
- Manage product descriptions, prices, image references, availability, and add-ons.
- View registered customers and the customer details needed to process orders.
- View order details and update order statuses through valid transitions.

**Cannot:**
- Create an admin account through public registration.
- Access or change payment-card details; the MVP does not collect them.

## 4. Scope

### 4.1 Included in the MVP

- Customer-facing website and responsive navigation.
- Home, Menu, Product Details, About, Offers & Deals, Contact, Login, Register, Profile, Cart, Checkout, My Orders, Order Details, Privacy Policy, and Terms pages.
- Protected admin dashboard with product, category, order, and customer sections.
- Mandatory sign-in before order submission.
- Dynamic menu backed by PostgreSQL.
- The four initial food categories: Burgers, Fries, Shawarma, Paratha Rolls.
- Product images, descriptions, prices, and availability.
- Optional add-ons for selected products.
- Cart with quantity changes, line totals, subtotal, fees, and final total.
- Separate delivery, takeaway, and dine-in checkout experiences.
- COD and an explicitly simulated online-payment flow.
- Order confirmation, order history, and basic status tracking.
- Server-side validation, role checks, order ownership checks, and automated/manual testing.

### 4.2 Explicitly out of scope

- Real payment gateway integration or transfer of money.
- Collection or storage of card numbers, CVVs, wallet passwords, or bank credentials.
- Live rider GPS tracking, rider dispatch, or fleet management.
- Multi-restaurant marketplace features.
- Native mobile applications.
- Advanced sales analytics, loyalty points, inventory forecasting, or complex coupon engine.
- Automated SMS/WhatsApp notifications.
- Guest order submission.

## 5. Functional Requirements

Priority labels: **MUST** = required for MVP; **SHOULD** = include if practical without delaying the main ordering workflow; **LATER** = future enhancement.

### 5.1 Public website and menu

| ID | Priority | Requirement |
|---|---|---|
| PUB-01 | MUST | The visitor can open the home page and navigate to the main public pages. |
| PUB-02 | MUST | The visitor can browse menu categories and products without signing in. |
| PUB-03 | MUST | Each product displays its name, image, description, price, category, and availability. |
| PUB-04 | MUST | The visitor cannot add an unavailable product to a valid order. |
| PUB-05 | SHOULD | The home page can feature selected products or categories from admin-managed data. |
| PUB-06 | SHOULD | Offers & Deals can show simple promotional content; a discount engine is not required. |

**Acceptance criteria:** Menu content comes from the database. Product price and availability are not hard-coded into the customer UI. Empty-category, loading, and error states are understandable.

### 5.2 Registration, login, and profile

| ID | Priority | Requirement |
|---|---|---|
| AUTH-01 | MUST | A visitor can register a customer account using the agreed form fields. |
| AUTH-02 | MUST | A registered customer can log in and log out. |
| AUTH-03 | MUST | The system does not allow public registration to assign the `ADMIN` role. |
| AUTH-04 | MUST | A customer must be authenticated before submitting checkout. |
| AUTH-05 | MUST | A customer can view and update permitted profile fields. |
| AUTH-06 | MUST | A customer can create, edit, delete, and select their own saved delivery addresses. |
| AUTH-07 | MUST | Account pages and data are accessible only to the signed-in owner. |

**Acceptance criteria:** Invalid registration and login attempts show useful feedback. Passwords are never stored in plain text. A customer cannot read or change another customer's profile or address by changing a URL or request identifier.

### 5.3 Product details and customization

| ID | Priority | Requirement |
|---|---|---|
| MENU-01 | MUST | A customer can open a product detail page or dialog. |
| MENU-02 | MUST | A product can have zero or more optional add-ons/customizations. |
| MENU-03 | MUST | A customer can select add-ons only when they are enabled for that product. |
| MENU-04 | MUST | Each add-on displays its additional price. |
| MENU-05 | MUST | A product without add-ons can still be ordered with a selected quantity. |

**Acceptance criteria:** The selected options and their displayed prices are visible before adding to cart. The server verifies product/add-on relationships and recalculates prices at checkout.

### 5.4 Cart

| ID | Priority | Requirement |
|---|---|---|
| CART-01 | MUST | A customer can add a product and its selected add-ons to the cart. |
| CART-02 | MUST | A customer can increase/decrease quantity and remove cart lines. |
| CART-03 | MUST | The cart displays product name, selected add-ons, quantity, line total, and subtotal. |
| CART-04 | MUST | Cart data cannot be used to force a client-submitted price or total onto an order. |
| CART-05 | MUST | The cart is retained while the customer navigates the site; the initial implementation may persist it in the browser. |
| CART-06 | MUST | The checkout process revalidates product availability, add-ons, and current prices. |

**Acceptance criteria:** The same product with different add-on selections can appear as separate cart lines. Quantity must be a positive whole number within a reasonable server-enforced maximum. If a product or add-on becomes unavailable, checkout explains the issue and blocks submission until resolved.

### 5.5 Order types and checkout

The checkout must first let the customer choose one of three order types. Each type then presents only the details relevant to that service.

#### Home delivery

- Select a saved address or enter a new delivery address.
- Collect a contact phone number.
- Validate that the selected address is within a configured delivery zone.
- Calculate delivery charges on the server from the zone configuration.
- Show subtotal, delivery fee, and final total before submission.

#### Takeaway

- Collect customer contact details.
- Show that the order is for pickup from the restaurant.
- Display the order reference and pickup instructions after submission.
- A scheduled pickup-time selector is not required for the first version unless later confirmed.

#### Dine-in

- Collect customer contact details and a short optional note.
- Clearly label the order as dine-in.
- A table reservation/management system is not part of the MVP. Table number behavior remains a configuration decision; do not invent a real table inventory.

#### Shared checkout requirements

| ID | Priority | Requirement |
|---|---|---|
| CHECK-01 | MUST | Only an authenticated customer can submit an order. |
| CHECK-02 | MUST | The customer can choose Delivery, Takeaway, or Dine-in. |
| CHECK-03 | MUST | Each order type has its own checkout fields and validation. |
| CHECK-04 | MUST | The checkout shows an itemized summary and final total before submission. |
| CHECK-05 | MUST | The server verifies prices, quantities, availability, add-ons, delivery eligibility, and fees. |
| CHECK-06 | MUST | A successful submission creates one order and its item snapshots atomically. |
| CHECK-07 | MUST | The customer receives an order confirmation with a unique order reference. |
| CHECK-08 | MUST | The cart is cleared only after the order is successfully created. |
| CHECK-09 | SHOULD | Duplicate submissions are guarded against where practical. |

**Acceptance criteria:** A failure during order creation must not create a partial order or clear the cart. The browser cannot alter the final amount by modifying local state or request payloads.

### 5.6 Payment

| ID | Priority | Requirement |
|---|---|---|
| PAY-01 | MUST | COD is selectable at checkout. |
| PAY-02 | MUST | An online-payment option may open a mock/demo flow. |
| PAY-03 | MUST | All online-payment screens clearly state that the payment is simulated and no money is transferred. |
| PAY-04 | MUST | The website does not request or store card numbers, CVVs, wallet passwords, or banking credentials. |
| PAY-05 | LATER | Real payment gateway integration can be considered after the MVP. |

**Acceptance criteria:** COD is recorded as pay-on-delivery. The online demo records only a safe demo state, never card or wallet credentials, and does not imply that a real transaction occurred.

### 5.7 Orders and status tracking

| ID | Priority | Requirement |
|---|---|---|
| ORDER-01 | MUST | The system persists the order, order items, selected customization snapshots, totals, order type, and payment method. |
| ORDER-02 | MUST | A customer can view their own order list and order details. |
| ORDER-03 | MUST | A customer can see the latest order status. |
| ORDER-04 | MUST | An admin can view orders and their relevant fulfillment details. |
| ORDER-05 | MUST | An admin can update order status through allowed transitions. |
| ORDER-06 | MUST | Historical order details remain unchanged if a product is later edited or deactivated. |
| ORDER-07 | LATER | Live rider GPS location is not included. |

**Proposed MVP statuses:**

1. `PLACED` — submitted by the customer.
2. `CONFIRMED` — accepted by the restaurant.
3. `PREPARING` — being prepared.
4. `READY` — ready for pickup/dine-in, or ready for dispatch.
5. `OUT_FOR_DELIVERY` — used only for delivery orders.
6. `COMPLETED` — delivered, collected, or dine-in order completed.
7. `CANCELLED` — reserved for admin cancellation if cancellation is enabled; customer self-cancellation is not in the initial scope.

Status path depends on order type: delivery typically follows `PLACED → CONFIRMED → PREPARING → READY → OUT_FOR_DELIVERY → COMPLETED`; takeaway and dine-in follow `PLACED → CONFIRMED → PREPARING → READY → COMPLETED`.

### 5.8 Admin dashboard

| ID | Priority | Requirement |
|---|---|---|
| ADMIN-01 | MUST | Only users with the `ADMIN` role can access admin pages and server operations. |
| ADMIN-02 | MUST | Admin can list, create, edit, and deactivate products. |
| ADMIN-03 | MUST | Admin can manage category names and descriptions. |
| ADMIN-04 | MUST | Admin can update product price, description, image reference, category, availability, and add-ons. |
| ADMIN-05 | MUST | Admin can view orders, open details, and update statuses. |
| ADMIN-06 | MUST | Admin can view a list of registered customers and the limited information needed to process orders. |
| ADMIN-07 | SHOULD | Admin product/order lists can provide basic search or status filters. |
| ADMIN-08 | LATER | Advanced sales analytics, inventory forecasting, and complex coupon management are not part of the MVP. |

**Acceptance criteria:** Admin changes to products and categories appear on the public menu after refresh/revalidation. Deleting a product must not damage historical orders; prefer deactivation/soft delete when referenced by an order.

## 6. Main Pages and Route Inventory

| Area | Page / route | Access |
|---|---|---|
| Store | `/` | Public |
| Store | `/menu` | Public |
| Store | `/menu/[slug]` | Public |
| Store | `/about` | Public |
| Store | `/offers` | Public |
| Store | `/contact` | Public |
| Store | `/privacy` | Public |
| Store | `/terms` | Public |
| Auth | `/login` | Public |
| Auth | `/register` | Public |
| Customer | `/account` | Authenticated customer |
| Customer | `/account/profile` | Authenticated customer |
| Customer | `/account/addresses` | Authenticated customer |
| Customer | `/cart` | Public/browser cart; login required before order submission |
| Customer | `/checkout` | Authenticated customer |
| Customer | `/orders` | Authenticated customer |
| Customer | `/orders/[orderNumber]` | Order owner or admin |
| Admin | `/admin` | Admin only |
| Admin | `/admin/products` | Admin only |
| Admin | `/admin/categories` | Admin only |
| Admin | `/admin/orders` | Admin only |
| Admin | `/admin/customers` | Admin only |

## 7. Business Rules and Data Rules

1. All customer-facing prices are shown in PKR.
2. Store money as integer paisa values (or an exact decimal representation); never calculate prices with JavaScript floating-point amounts.
3. Product, add-on, and delivery prices are re-read from the database on the server during checkout.
4. The server computes the final total. Client-provided totals are display hints only and are never trusted.
5. Every order item records a snapshot of the product name, unit price, selected add-ons, add-on prices, quantity, and line total at order time.
6. Product edits/deactivation must not rewrite previous order details.
7. Only available products and currently enabled add-ons may be ordered.
8. A delivery order must have a valid address within a configured delivery zone.
9. Public registration always creates a `CUSTOMER` account. Admin creation is a controlled setup operation.
10. Customers may read only their own profile, addresses, cart state (if persisted), and orders.
11. The online-payment demo must not collect payment credentials or call a real payment service.
12. Do not advertise exact delivery coverage, hours, address, or product claims until confirmed.

## 8. Non-Functional Requirements

### Security and privacy

- Hash passwords with a suitable password-hashing algorithm if password-based login is used.
- Keep session secrets, database URLs, and other credentials in environment variables.
- Validate all client-submitted data at the server boundary.
- Enforce role checks and resource ownership in server-side code for every protected read and mutation.
- Avoid exposing private fields or full customer records to public pages.
- Do not store payment-card or banking credentials.

### Usability and accessibility

- Make navigation and checkout understandable without instructions.
- Provide clear labels, validation feedback, loading states, empty states, and error messages.
- Support keyboard navigation and visible focus indicators.
- Use semantic HTML and meaningful alternative text for informative images.
- Maintain readable contrast for text and controls.

### Performance and maintainability

- Use responsive, appropriately sized food images.
- Prefer server rendering/data fetching for static or database-backed page content; use client-side components where interaction requires them.
- Use typed data models and reusable components.
- Avoid unnecessary client-side JavaScript and duplicate business logic.

### Compatibility

- Support current major desktop and mobile browsers.
- Test common mobile, tablet, and desktop viewport sizes.

## 9. Key User Journeys

### Customer order journey

1. Visitor opens the home page and explores the menu.
2. Visitor opens a product and selects optional extras if available.
3. Visitor adds products to the cart and reviews the subtotal.
4. Visitor chooses checkout and is prompted to register or log in if not authenticated.
5. Customer chooses delivery, takeaway, or dine-in.
6. Customer enters the details required for that order type.
7. Customer chooses COD or the online-payment demo.
8. Customer reviews the order and submits it.
9. Website confirms the order and shows the order reference.
10. Customer opens My Orders to view current status and order history.

### Admin order journey

1. Admin signs in using a provisioned admin account.
2. Admin opens the dashboard and views incoming orders.
3. Admin opens an order to review products, customer contact, order type, and fulfillment details.
4. Admin updates the status through a valid status path.
5. Customer sees the updated status in their account.

### Admin menu journey

1. Admin opens Products or Categories.
2. Admin creates or edits a category/product and sets its price, image reference, and availability.
3. Server validates the submitted values and persists the change.
4. Customer menu reflects the updated catalogue.

## 10. MVP Test and Acceptance Checklist

### Authentication and access

- [ ] Registration creates a customer, not an admin.
- [ ] Login/logout works and sessions are checked server-side.
- [ ] Signed-out users cannot submit an order.
- [ ] Customers cannot open admin pages/actions.
- [ ] Customers cannot access another customer's profile, address, or orders.

### Menu and cart

- [ ] Products/categories load from the database.
- [ ] Admin create/edit/deactivate changes are reflected on the public menu.
- [ ] Unavailable items cannot be ordered.
- [ ] Product add-ons are only selectable for linked products.
- [ ] Quantities, add-on prices, subtotal, and total are accurate.
- [ ] Changing a browser-submitted price does not change the server total.

### Checkout and orders

- [ ] Delivery flow requires a valid address and calculates the configured delivery fee.
- [ ] Takeaway flow records a pickup order and displays the order reference.
- [ ] Dine-in flow records the correct order type and dine-in note/details.
- [ ] COD checkout works.
- [ ] Online-payment demo is clearly labelled and does not collect credentials or charge money.
- [ ] One successful checkout creates one complete order with item snapshots.
- [ ] Failed checkout does not create partial records or clear the cart.
- [ ] Customer can see their order and latest status.
- [ ] Admin can view and update orders using valid transitions.

### Presentation quality

- [ ] Main pages are responsive.
- [ ] Navigation, forms, buttons, loading, empty, and error states work.
- [ ] No broken links or unlabelled demo payment behavior.

## 11. Open Decisions — Resolve Before the Related Feature

These decisions are intentionally not fabricated. Use the defaults below to keep early implementation moving, then confirm them before the relevant feature is considered complete.

| Topic | Current state / safe MVP default | Resolve by |
|---|---|---|
| Final menu items and exact prices | Use clearly labelled sample products/prices in seed data; currency PKR | Before menu demo/final data |
| Restaurant address and contact details | Use placeholders in development; do not publish fake business details | Before public content is finalized |
| Delivery sectors and charges | Use configurable demo zones and clearly marked sample fee; do not claim every sector is actually served | Before delivery checkout is finalized |
| Dine-in table handling | MVP records a dine-in order plus optional note; no table inventory unless confirmed | Before dine-in checkout is finalized |
| Takeaway pickup slot | No scheduled slot; admin status communicates readiness | Before takeaway checkout is finalized |
| Customer cancellation | No self-cancellation in MVP | Before any cancel control is added |
| Order confirmation | Order starts as `PLACED`; admin confirms it | Before order workflow is finalized |
| Cart persistence | Browser local storage for MVP; server revalidates every item | Before cart implementation |
| Product image management | Store a validated image URL/path; use project-owned static assets initially; upload service can come later | Before admin product forms |
| Offers management | Static/admin-authored content; no discount engine | Before offers page |
| Exact visual assets/logo | Color direction is selected; final logo and assets are still needed | During design implementation |

---

## 12. Definition of Ready and Definition of Done

### Definition of Ready

A feature is ready to implement when its expected behavior, role permissions, data required, error/empty states, and acceptance checks are understood. Open decisions in Section 11 must be resolved if they materially affect that feature.

### Definition of Done

A feature is complete when:

- Its responsive UI is implemented.
- Its server/database behavior works where required.
- Inputs are validated on the server.
- Authorization and ownership checks are enforced.
- Loading, success, empty, and error states are handled.
- Relevant automated tests or documented manual checks pass.
- Existing customer/admin flows are not broken.

---

**Document note:** This PRD is the functional source of truth for the MVP. When product scope changes, update this document first, then update `plan.md` and any affected design/architecture sections.
