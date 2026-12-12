# Afaq Foods — UI/UX Design Specification

> **Purpose:** Define the visual system, page layouts, reusable interface patterns, and interaction behavior for the Afaq Foods MVP.
>
> **Brand:** Afaq Foods  
> **Design direction:** Modern Dark + Bright and Energetic  
> **Status:** Implementation baseline  
> **Version:** 1.0  
> **Related documents:** `PRD.md`, `ARCHITECTURE.md`

---

## 1. Design Goals

The Afaq Foods website should feel like a modern, energetic fast-food brand while remaining simple and trustworthy to use.

1. Make food the visual focus through strong product photography.
2. Make menu discovery and ordering fast and obvious.
3. Combine a dark charcoal foundation with bright red and yellow highlights and clean white surfaces.
4. Make prices, availability, customizations, and order totals easy to understand.
5. Keep customer and admin interfaces visually related but functionally distinct.
6. Work comfortably on mobile first, then scale up for tablet and desktop.

## 2. Brand and Visual Direction

### 2.1 Brand identity

- **Brand name:** AFAQ FOODS
- **Brand promise:** Fresh ingredients and good taste.
- **Tagline placeholder:** “FRESH. HOT. DELICIOUS.”
- **Personality:** Energetic, approachable, confident, affordable, and food-focused.
- **Avoid:** A luxury fine-dining look, overly playful cartoon styling, excessive gradients, or visual clutter.

### 2.2 Color palette

The design combines the dark palette from the modern-dark direction with the bright energy of the yellow/orange direction.

| Token | Hex | Use |
|---|---|---|
| `--color-brand-black` | `#171717` | Header, footer, hero, dark sections |
| `--color-brand-charcoal` | `#222222` | Secondary dark surfaces |
| `--color-brand-red` | `#E53935` | Primary brand accent, active states, important highlights |
| `--color-brand-yellow` | `#FFC928` | Primary CTA accent, badges, offer highlights |
| `--color-brand-white` | `#FFFFFF` | Text on dark surfaces, cards |
| `--color-page` | `#F7F7F5` | Main light content background |
| `--color-surface` | `#FFFFFF` | Cards, forms, menus |
| `--color-text` | `#202020` | Primary text on light surfaces |
| `--color-muted` | `#6B7280` | Secondary text |
| `--color-border` | `#E5E7EB` | Input and card borders |
| `--color-success` | `#15803D` | Success state |
| `--color-warning` | `#B45309` | Warning state |
| `--color-error` | `#B91C1C` | Error state |

**Usage rules:**

- Use charcoal/black for the brand frame: header, hero, footer, and selected feature bands.
- Use white or warm off-white surfaces for menu browsing, product cards, and forms to keep food and text readable.
- Use yellow for the main high-emphasis action on dark backgrounds; verify text contrast before choosing black or charcoal button text.
- Use red for brand emphasis, selected category indicators, important price/offer details, and destructive actions only when appropriate.
- Do not use red and yellow on every element. Accent colors should guide attention, not overwhelm the food photography.
- Status colors must remain consistent and must not be used as decoration.

### 2.3 Typography

Recommended initial type pairing:

- **Headings:** Poppins, bold/semi-bold.
- **Body and UI:** Inter, regular/medium.
- **Fallback:** system sans-serif.

Type hierarchy:

| Style | Typical use | Desktop guidance | Mobile guidance |
|---|---|---:|---:|
| Display | Homepage hero headline | 48–64 px | 34–42 px |
| H1 | Page title | 36–44 px | 28–34 px |
| H2 | Main section title | 28–32 px | 24–28 px |
| H3 | Card/section title | 20–24 px | 18–22 px |
| Body | Paragraphs and product info | 16 px | 15–16 px |
| Small | Labels, helper text, metadata | 13–14 px | 13–14 px |

Use sentence case for most interface text. Reserve uppercase text for short brand labels or small eyebrow text.

### 2.4 Shape, spacing, and elevation

- Use a consistent spacing scale based on 4 px increments.
- Main content max width: approximately 1200–1280 px.
- Product-card radius: 14–18 px.
- Form/control radius: 8–12 px.
- Pill radius for category chips and small tags.
- Use subtle borders and shadows rather than heavy card shadows.
- Use clear section spacing; avoid packing every content area tightly.

## 3. Layout System and Responsive Behavior

### 3.1 Breakpoints

Use Tailwind's standard responsive breakpoints unless the implementation requires a documented adjustment:

- Small screens: below 640 px
- Medium/tablet: 640–1023 px
- Large/desktop: 1024 px and above

### 3.2 Responsive rules

- Mobile navigation becomes a menu/drawer with large touch targets.
- Desktop navigation keeps primary links visible and shows account/cart actions clearly.
- Product grids: 2 columns on narrow phones where cards remain readable, 2–3 columns on tablet, 3–4 columns on desktop.
- Checkout uses a single-column layout on mobile and can use a two-column form + order summary layout on desktop.
- Admin tables must remain usable on smaller screens through horizontal scroll or a stacked/card layout; do not shrink text until it becomes unreadable.
- Buttons and controls should have comfortable touch areas (target at least 44 px high where practical).
- Avoid fixed-width content that causes horizontal page overflow.

## 4. Global Site Structure

### 4.1 Header

**Desktop:**
- Afaq Foods logo/wordmark on the left.
- Navigation: Home, Menu, About, Offers, Contact.
- Account/Profile action and cart icon on the right.
- Cart displays item count when items are present.

**Mobile:**
- Logo on the left.
- Cart and menu toggle on the right.
- Navigation opens in a drawer or dropdown panel.
- Drawer links have clear focus and active states.

Header should be dark charcoal or black. Use yellow/red accents sparingly for active links and cart indicators.

### 4.2 Footer

Include:
- Afaq Foods wordmark and short brand statement.
- Main navigation links.
- Contact information only when confirmed; development placeholders must be visibly marked as placeholders.
- Privacy Policy and Terms links.
- Copyright line.

Do not invent a street address, phone number, opening hours, or social profile.

## 5. Page-by-Page Design Requirements

### 5.1 Home page (`/`)

Recommended section order:

1. **Hero:** bold headline, short value statement, prominent “Explore Menu” CTA, and a large hero food image.
2. **Category shortcuts:** Burgers, Fries, Shawarma, Paratha Rolls.
3. **Featured/popular products:** product cards sourced from the database; if no products are marked featured, use a neutral “Popular picks”/category feature or seeded demo selection.
4. **Brand promise:** concise freshness/taste message. Avoid unverified claims about actual kitchen practices.
5. **How ordering works:** Choose food → Select order type → Enjoy.
6. **Offers preview:** simple promotional cards if content exists.
7. **Footer.**

Hero headline direction: “Big Taste. Good Price.” This is a design suggestion, not locked copy.

### 5.2 Menu page (`/menu`)

- Page title and short introduction.
- Category filter chips or tabs.
- Responsive product grid.
- Product card includes image, product name, short description, price in PKR, availability indicator, and View/Add action.
- Unavailable products are visibly marked and cannot be added.
- Search/filter can be added if it does not delay the core browse experience.
- Provide an empty state when a category has no available products.

### 5.3 Product detail page/dialog (`/menu/[slug]`)

- Large product image.
- Product name, description, category, and base price.
- Add-on/customization group(s), if configured for the product.
- Add-on name and extra price shown clearly.
- Quantity selector.
- Calculated item total.
- Primary “Add to Cart” action.
- Validation for required choices, if any are introduced later.

Keep the customization UI simple: checkboxes for optional add-ons; radio buttons only when one choice must be selected from a group.

### 5.4 Cart page (`/cart`)

- List of cart lines with image, product name, selected add-ons, quantity control, line total, and remove action.
- Subtotal clearly displayed.
- Continue Shopping and Proceed to Checkout actions.
- Empty-cart illustration/message and a menu CTA.
- If product price/availability changed, show a clear notice and refresh the cart line using current server data before checkout.

### 5.5 Checkout (`/checkout`)

Checkout starts with a clear order-type selector:

- Home Delivery
- Takeaway
- Dine-in

After selection, show only the relevant fields.

**Delivery form:** saved address selector, add-new-address option, phone number, delivery zone/status feedback, and delivery fee.

**Takeaway form:** contact name/phone and pickup instructions. No pickup time scheduler in the initial version; order status communicates readiness.

**Dine-in form:** contact name/phone and optional note. Do not display an invented table list; a table-number field can be added after the restaurant's table workflow is confirmed.

**Shared summary:** item list, add-ons, subtotal, delivery fee when applicable, payment method, and final total.

**Payment selection:** COD plus “Online Payment (Demo)” with clear text such as “Demo only — no money will be charged.” Never display a real card-entry form.

The Place Order button should show loading state and prevent accidental repeat clicks while the order request is processing.

### 5.6 Authentication pages (`/login`, `/register`)

- Simple centered form panel on a calm light surface.
- Afaq Foods wordmark and concise page heading.
- Visible labels, field-level validation, show/hide password control if practical, and clear error messages.
- Link between Login and Register.
- Do not add social login unless it is deliberately included in the implementation scope.

### 5.7 Customer account and order pages

**Profile:** basic personal details and edit/save feedback.

**Addresses:** saved address cards, default address marker if supported, add/edit/delete actions.

**My Orders:** list with order reference, date, order type, total, and current status. Use a clear status badge and View Details action.

**Order Details:** order reference, placed date, items and snapshots, order type, fulfillment details, payment method, total breakdown, and a simple status timeline.

Customers must never see other customers' records.

### 5.8 Admin dashboard

Use a more utilitarian interface while retaining the same brand colors.

**Admin shell:**
- Sidebar or compact top navigation for Dashboard, Products, Categories, Orders, Customers.
- Clear page title and main action button.
- User/account menu and logout.

**Dashboard overview:** simple summary cards (e.g., total orders, pending orders, products, customers) are acceptable if sourced from real database counts. Do not build advanced charts or analytics.

**Product management:** table/list with product image, name, category, price, availability, edit, and deactivate actions. Product form includes name, slug if managed manually, description, category, price, image URL/path, availability, featured flag if used, and add-on relationships.

**Category management:** list, add, edit, and safe delete/deactivate behavior.

**Order management:** list with order reference, date, customer, order type, total, payment method, and status. Provide status filters and detail view. Status controls must only offer valid next states.

**Customer management:** list only relevant customer fields (name, email, phone, joined date, order count if available). Avoid exposing password/session details.

### 5.9 About, Offers, Contact, Privacy, and Terms

- Use a consistent content-page layout with clear headings and readable line length.
- Offers can be static/admin-authored promotional content; do not imply a discount engine exists.
- Contact details must be confirmed or visibly placeholder content during development.
- Privacy and Terms pages are draft project content and require review before a real public business launch.

## 6. Reusable Components

Suggested UI components to implement as reusable building blocks:

### Global
- `SiteHeader`
- `MobileNavDrawer`
- `SiteFooter`
- `PageContainer`
- `SectionHeading`
- `PrimaryButton`, `SecondaryButton`, `IconButton`
- `FormField`, `TextInput`, `SelectField`, `TextareaField`
- `StatusBadge`
- `LoadingState`, `EmptyState`, `ErrorState`
- `ConfirmDialog` for destructive admin actions

### Menu and cart
- `CategoryChip`
- `CategoryNav`
- `ProductCard`
- `ProductGrid`
- `ProductCustomizationForm`
- `QuantityStepper`
- `CartLineItem`
- `OrderSummary`

### Checkout and account
- `OrderTypeSelector`
- `AddressSelector`
- `PaymentMethodSelector`
- `CheckoutProgress` (optional, if it makes the flow clearer)
- `OrderStatusTimeline`
- `OrderCard`

### Admin
- `AdminShell`
- `AdminSidebar`
- `AdminPageHeader`
- `AdminDataTable` or responsive equivalent
- `ProductForm`
- `CategoryForm`
- `OrderStatusControl`

Build only components that are actually used. Avoid making a large generic component system before the first pages exist.

## 7. Interaction and State Guidelines

Every interactive component must show its state clearly.

| Situation | Required behavior |
|---|---|
| Button pending | Disable duplicate action and show a loading label/indicator |
| Form invalid | Show field-level message and preserve safe user input |
| Form success | Show confirmation and navigate/update the relevant content |
| Empty menu/category | Explain there are no items and provide a way back to the menu |
| Empty cart | Show a menu CTA |
| Product unavailable | Mark unavailable and disable add-to-cart |
| Out-of-zone delivery | Explain that delivery is unavailable for that address; do not allow submit |
| Order submitted | Show order number/reference and next step |
| Payment demo | Clearly state that it is a mock demonstration and no payment is made |
| Admin destructive action | Require confirmation and explain what will happen |
| Unauthorized access | Redirect or show a safe not-authorized state without exposing data |

## 8. Accessibility and Content Rules

- Use semantic headings in a logical order.
- Use real `<button>`, `<a>`, `<label>`, and form elements.
- Every input has a visible label or programmatic accessible name.
- Keyboard users can reach and operate navigation, dialogs, quantity controls, and forms.
- Focus state must be visible against both dark and light surfaces.
- Do not use color alone to communicate product availability, errors, or order status.
- Provide meaningful alt text for food/product images; decorative images use empty alt text.
- Respect reduced-motion preferences for nonessential animations.
- Ensure body text and buttons have accessible contrast.
- Avoid unnecessary animation, auto-playing video, and excessive motion.

### Content tone

- Short, friendly, direct, and appetizing.
- Avoid overclaiming “best in Islamabad,” exact delivery times, or freshness practices that have not been verified.
- Prices use a consistent PKR format, e.g. `Rs. 450`.
- Product descriptions should be brief and specific.

## 9. Imagery and Asset Direction

- Use high-quality, appetizing food photography with consistent lighting and crop style.
- Prioritize real Afaq Foods product photos if available.
- For the prototype, use images that are legally usable and replaceable; do not assume a random web image is licensed for commercial use.
- Keep product image aspect ratios consistent in product cards.
- Use a predictable fallback image when a product image is missing or fails to load.
- Avoid text baked into food images; text should remain real HTML for accessibility and responsive behavior.
- Store images in a centralized asset location and keep the database field as an image path/URL, not binary image data.

## 10. Visual QA Checklist

- [ ] Dark header/footer and bright accents feel like one coherent brand.
- [ ] Primary CTA is easy to find and visually consistent.
- [ ] Product photos have consistent sizing and do not stretch.
- [ ] Price and availability are easy to identify on every product card.
- [ ] All three order types are clear at checkout.
- [ ] COD and demo online payment cannot be confused.
- [ ] Mobile navigation and cart actions are comfortable to use.
- [ ] Forms have visible labels, helper text, and errors.
- [ ] Admin tables/forms are usable at tablet and phone widths.
- [ ] Empty, loading, error, success, and disabled states are designed.
- [ ] Focus indicators and contrast are checked.

---

**Design note:** This document is the UI/UX source of truth. If a design decision changes, update this document and any affected implementation details in `ARCHITECTURE.md`.
