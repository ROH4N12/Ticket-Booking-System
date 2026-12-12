# Design Specification (`docs/design-spec.md`)

Derived from the five PNG screenshots in `design/`:
- `design/Screenshot 2026-12-11 110130.png` — Desktop Event Listing, Empty State, Loading Skeletons
- `design/Screenshot 2026-12-11 110137.png` — Desktop Booking Modal (+ variants) & My Bookings (+ Cancel Dialog & Empty State)
- `design/Screenshot 2026-12-11 110144.png` — Desktop Admin Event Management (+ Add/Edit Form, Add Seats Dialog, Delete Dialog)
- `design/Screenshot 2026-12-11 110150.png` — Desktop Login & Register (+ Error Variants)
- `design/Screenshot 2026-12-11 110157.png` — Mobile Event Listing, Booking Bottom Sheet, My Bookings

> **Note:** No `design/stitch-export/` HTML or CSS files are present in `design/`. All exact hex tokens below come from the project's established palette, while visual pixel measurements, opacities, blur radii, and spacing values read from the PNG screenshots are marked **estimated**.

---

## 1. Design Tokens

### Colors
| Token / Role | Value | Usage |
| --- | --- | --- |
| `ink` | `#1A0710` | Base page background |
| `oxblood` | `#8C1C34` | Upper ambient glow blob, deep wine accents |
| `petrol` | `#0F5560` | Right/mid ambient glow blob, conference category accent |
| `ember` | `#C2562B` | Lower ambient glow blob, concert/warm accents |
| `brass` | `#E8B34B` | Primary CTA buttons, active nav pill, brand badge, highlight totals |
| `ivory` | `#FBF3E8` | Primary text, headings, prices |
| `mist` | `#D9C8C3` | Secondary text, venue/date metadata, helper labels |
| `available` | `#34D399` | Available seats badge text/icon |
| `few` | `#FBBF24` | Few seats left (`< 10`) badge text/icon |
| `soldout` | `#FB7185` | Sold out badge & validation error text |
| `cancelled` | `#94A3B8` | Cancelled booking status badge |
| Danger fill | `rgba(153, 27, 27, 0.85)` *(estimated)* | Destructive action buttons (`Cancel`, `Delete`), login error banner |
| Danger soft fill | `rgba(251, 113, 133, 0.25)` *(estimated)* | Confirmation dialog destructive button (`Confirm cancel` / `Delete event` in screenshots) |
| Input fill | `rgba(26, 7, 16, 0.55)` *(estimated)* | Text/number/select inputs inside glass containers |

### Typography
- **Display family:** `Fraunces` (`"Fraunces Variable", "Fraunces", Georgia, serif`)
- **Body family:** `Inter` (`"Inter Variable", "Inter", system-ui, sans-serif`) with `font-variant-numeric: tabular-nums`

| Role | Family | Weight *(estimated)* | Size / Line-Height *(estimated)* | Letter Spacing *(estimated)* |
| --- | --- | --- | --- | --- |
| Page title (`Upcoming events`, `My Bookings`, `Event Management`) | `Fraunces` | `600` | `28px` / `34px` (`1.75rem`) | `-0.02em` |
| Modal / Card hero title | `Fraunces` | `600` | `18px–20px` / `24px–28px` | `-0.01em` |
| Body / metadata | `Inter` | `400` | `14px` / `20px` | `0` |
| Input label | `Inter` | `500` | `12px` / `16px` | `0` |
| Badge / pill | `Inter` | `600` | `11px–12px` / `16px` *(enforced `>= 12px` in implementation)* | `0.01em` |
| Table header (`Code`, `Name`, `Venue`, ...) | `Inter` | `600` | `12px` / `16px` | `0.01em` |
| Button | `Inter` | `600` | `14px` / `20px` | `0` |

### Spacing, Radii, Borders & Shadows *(all measurements estimated)*
- **Page container:** `max-width: 1152px–1200px` (`max-w-6xl`), horizontal padding `16px–24px`, vertical section gap `20px–24px`.
- **Card padding:** `16px–20px` (`p-4` to `p-5`) for event cards and booking rows; `24px–32px` (`p-6` to `p-8`) for modals, empty states, and auth cards.
- **Grid gap:** `16px–20px` (`gap-4` to `gap-5`).
- **Border radii:**
  - Floating navbar (desktop): `9999px` (`rounded-full`); mobile navbar container: `24px` (`rounded-3xl`).
  - Event cards, modals, filter bar, table container, auth card: `16px–24px` (`rounded-2xl`).
  - Inputs & inner summary wells: `10px–12px` (`rounded-xl`).
  - Buttons, category chips, status badges: `9999px` (`rounded-full`).
- **Shadows:** Subtle dark elevation shadow beneath floating navbar and modals (`0 20px 50px rgba(0, 0, 0, 0.45)`, *estimated*).
- **Glass surfaces:**
  - `.glass` (cards, navbar, filter bar, booking rows): fill `rgba(251, 243, 232, 0.10)` *(estimated)*, `backdrop-filter: blur(16px)` *(estimated)*, border `1px solid rgba(255, 225, 200, 0.22)` *(estimated)*, top highlight `inset 0 1px 0 rgba(255, 245, 235, 0.22)` *(estimated)*.
  - `.glass-strong` (modals, auth card, confirmation dialogs): fill `rgba(251, 243, 232, 0.18)` *(estimated)*, `backdrop-filter: blur(20px)` *(estimated)*, border `1px solid rgba(255, 225, 200, 0.26)` *(estimated)*.
  - `.ticket-notch`: semicircular edge cutouts at `50%` vertical height on left/right card edges (`12px` radius, *estimated*).
  - `.grain`: subtle inline SVG fractal-noise overlay across the fixed background (`opacity: 0.06`, *estimated*).

### Glow Blobs per Screen *(positions/sizes estimated)*
- **Base:** Fixed `#1A0710` (`ink`) canvas.
- **Blob 1 (top-left/upper-center):** `oxblood` (`#8C1C34` at `~40–45%` opacity), `~540px` diameter, `blur(130px)`.
- **Blob 2 (mid-right):** `petrol` (`#0F5560` at `~35–40%` opacity), `~480px` diameter, `blur(130px)`.
- **Blob 3 (bottom-left/center):** `ember` (`#C2562B` at `~25–30%` opacity), `~450px` diameter, `blur(140px)`.

### Button Styles
- **Primary (`brass`):** `bg-brass text-ink font-semibold rounded-full` (`#E8B34B` fill, `#1A0710` text).
- **Secondary (`glass`):** Transparent/tinted glass fill (`rgba(251, 243, 232, 0.08–0.12)`, *estimated*) with `1px solid rgba(255, 225, 200, 0.22)` border and `ivory` text.
- **Danger:** Deep crimson (`Cancel`, `Delete` row actions) or soft rose (`Delete event` / `Confirm cancel` in confirmation dialogs).
- **Disabled (`Sold out`, `Started`, disabled `Confirm Booking`):** Muted dark glass fill (`rgba(251, 243, 232, 0.06)`, *estimated*), muted `mist` text, non-interactive cursor.

### Badge Styles
- **Category badges:** Pill chips with translucent category tint (`Concert`: warm ember/oxblood tint; `Conference`: petrol tint; `Sports`: crimson/rose tint; `Theatre`: muted plum/warm tint, *estimated*).
- **Status badges:**
  - `Available` / `N seats available` / `N seats left`: `#34D399` (`available`) text/icon on translucent green-tinted pill.
  - `Few seats left (N)`: `#FBBF24` (`few`) text/icon on translucent amber-tinted pill.
  - `Sold out`: `#FB7185` (`soldout`) text/icon on translucent rose-tinted pill.
  - `Started` / `Event started`: `mist` (`#D9C8C3`) text/clock icon on muted dark pill.
  - `Confirmed`: `#34D399` (`available`) check icon + text on green-tinted pill.
  - `Cancelled`: `#94A3B8` (`cancelled`) text/icon on neutral slate-tinted pill.

---

## 2. Component Inventory

| Component | Layout & Dimensions *(estimated)* | Tokens / Classes Used | Screenshot Source |
| --- | --- | --- | --- |
| **Navbar** | Floating pill (`~56px` height desktop), left Encore icon+title, center nav pills, right user chip + Sign Out | `.glass`, `brass` active pill, `ivory`, `mist`, `Fraunces` | `110130.png`, `110137.png`, `110144.png`, `110157.png` |
| **User chip** | Inline pill showing `Name` + role badge (`User` / `Admin`) | `ivory`, `brass` role tag, `rgba(255,255,255,0.15)` | `110130.png`, `110137.png`, `110144.png` |
| **Page header** | Title left (`Fraunces`), optional subtitle below, optional action button right (`Browse Events` / `+ Add Event`) | `Fraunces`, `ivory`, `mist`, `brass` button | `110130.png`, `110137.png`, `110144.png`, `110157.png` |
| **Filter bar** | Glass panel with 5-column row (search input, From date, To date, Min price, Max price) + category chips row + count & `Reset filters` | `.glass`, dark input fills, `ivory`, `mist` | `110130.png`, `110157.png` |
| **Category chips** | Row of rounded pills (`All`, `Concert`, `Conference`, `Sports`, `Theatre`) | `rounded-full`, active border/fill highlight, `ivory`/`mist` | `110130.png` |
| **Event card** | Vertical `.glass.ticket-notch` card (`~360px` wide desktop): top banner image/gradient (`~140px` tall), category + status pills row, `EVT-xxx` code, `Fraunces` title, venue, date/time, dotted divider, `Ticket price` + `$XX.00`, full-width CTA button | `.glass`, `.ticket-notch`, `Fraunces`, `ivory`, `mist`, `brass`, status colors | `110130.png`, `110157.png` |
| **Booking modal** | Centered `.glass-strong` modal (`~440px` wide desktop; bottom sheet on mobile): category+code pill, close `×`, title/venue/date, summary well with thumbnail/seats/unit price, ticket stepper well, price breakdown (`N x $XX.00`, `Total`), `Cancel` + `Confirm Booking`; plus error/started/success variants | `.glass-strong`, `brass`, `ivory`, `mist`, `available`, `soldout` | `110137.png`, `110157.png` |
| **Stepper** | `-` / numeric input / `+` circular/pill controls (`~36px` buttons) | `.glass` buttons, `ivory`, tabular-nums | `110137.png`, `110157.png` |
| **Booking row** | Horizontal `.glass.ticket-notch` row (`~96px` tall desktop; stacked card on mobile): thumbnail, status pill + `Booking #id` + `Booked ...`, `Fraunces` event title, venue + date, `Tickets`, `Total price`, `Cancel` / `Event started` action | `.glass`, `.ticket-notch`, `available`, `cancelled`, `mist`, danger button | `110137.png`, `110157.png` |
| **Admin table & row actions** | `.glass` panel with search input + count header, 9-column table (`Code`, `Name`, `Venue`, `Category`, `Date and time`, `Price`, `Seats left`, `Status`, `Actions`: `Add seats`, `Edit`, `Delete`) | `.glass`, `ivory`, `mist`, category/status badges, glass & danger action pills | `110144.png` |
| **Add / Edit event form** | `.glass-strong` 2-column form (`Event code`, `Category`, `Name`, `Venue`, `Date and time`, `Ticket price ($)`, `Seats available` on create), inline field errors, `Cancel` + `Save Event` | `.glass-strong`, `soldout` error text, `brass` submit | `110144.png` |
| **Add-seats dialog** | `.glass-strong` modal (`Seats to add` numeric input, validation hint, `Cancel` + `Add seats`) | `.glass-strong`, `ivory`, `mist`, `soldout` | `110144.png` |
| **Delete & Cancel dialogs** | `.glass-strong` confirmation cards with question, consequence text, `Cancel`/`Keep booking` + destructive confirm button | `.glass-strong`, `ivory`, `mist`, soft rose confirm button | `110137.png`, `110144.png`, `110157.png` |
| **Login & Register card** | Centered `.glass-strong` card (`~400px` wide) with Encore icon badge, `Welcome to Encore`, segmented `Sign in` / `Register` toggle, labeled inputs with icons, inline/banner error states, full-width `brass` CTA | `.glass-strong`, `brass`, `ivory`, `mist`, `soldout` / crimson error banner | `110150.png` |
| **Empty state** | `.glass` centered box with circular icon badge, heading, helper text, and CTA (`Reset filters` / `Browse events`) | `.glass`, `ivory`, `mist`, `brass` | `110130.png`, `110137.png`, `110157.png` |
| **Skeleton card** | `.glass.ticket-notch` card matching event card geometry with muted translucent placeholder blocks | `.glass`, `.ticket-notch`, muted `rgba(251,243,232,0.08)` blocks | `110130.png` |
| **Toast** | Not present in screenshots (see Deliberate Deviations) | `.glass-strong`, status accent border | — |

---

## 3. Layout per Screen (Desktop & Mobile `390px`)

- **Desktop (designed at `~1280px` width, *estimated*):**
  - **Navbar:** Single horizontal floating pill (`logo` left, `Events` / `My Bookings` / `Admin` center, `user chip` + `Sign Out` right).
  - **Event Listing:** 1-row 5-column filter bar + category chip strip above a **3-column** card grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`, inferred breakpoints `768px` / `1024px`).
  - **My Bookings:** Full-width stacked horizontal rows (`1` column).
  - **Admin Event Management:** Full-width data table with horizontal scroll fallback below `lg`.
  - **Login / Register:** Centered single-column card.
- **Mobile (`390px` width):**
  - **Navbar:** Compact top row (`Encore` logo left, `Sign Out` right) with navigation pills (`Events`, `My Bookings`, `Admin`) wrapping onto a second row below.
  - **Event Listing:** Collapses to **1-column** card stack; the 5-column filter bar collapses into a compact search bar + `Filters` button (opening a mobile filter sheet) + `Reset filters` row.
  - **Booking Modal:** Collapses into a bottom-anchored sheet (`rounded-t-3xl`) with stacked full-width `Confirm Booking` and `Cancel` buttons.
  - **My Bookings:** Horizontal row collapses into a vertical card with thumbnail + info on top and `Tickets` / `Total price` / `Cancel` in a footer row.

---

## 4. Deliberate Deviations

1. **Category gradients / licensed images instead of Stitch photos:** Event cards use clean category-themed gradients or licensed assets rather than the unverified stock photos shown in the Stitch mockups.
2. **Minimum text size `12px`:** All UI text is enforced at `>= 12px` (`text-xs` or larger). In the screenshots, the following elements appear smaller than `12px` (*estimated* `10px–11px`): event codes (`EVT-101`..`EVT-106`), user role chip (`User`/`Admin`), category/status micro-pills, and table cell/header metadata.
3. **CSS-masked ticket notches:** `.ticket-notch` uses CSS `mask-image` radial cutouts rather than painted background dots so the blurred glow background shows through cleanly.
4. **No Confirm button on started events:** The mobile started-state bottom sheet screenshot (`110157.png`) shows a disabled `Confirm Booking` button beside `Close`; per requirements, started events render only `Close` (matching the desktop started-state modal in `110137.png`) with no Confirm button.
5. **Empty date filters by default:** `110130.png` shows pre-filled `From date` (`10 Dec 2026`) and `To date` (`31 Jan 2027`); in the app, date filters start empty so all upcoming events appear immediately.
6. **Cancel confirmation button labels:** `110137.png` and `110157.png` show `Keep booking` and `Confirm cancel`; the app uses `Keep booking` and `Yes, cancel booking`.
7. **Elements not shown in screenshots:** Toast notifications, loading skeletons for My Bookings / Admin / mutations, and the mobile filter sheet are designed using the same `.glass` / `.glass-strong` tokens because they do not appear in the screenshots.

---

## 5. Values Marked "Estimated" (No HTML/CSS Export Present)

Because `design/` contains PNG screenshots only (no `design/stitch-export/`), the following values could not be read from source CSS and are **estimated**:
- Desktop reference viewport width (`~1280px`) and max container width (`1152px–1200px`).
- All font sizes, line heights, font weights, and letter-spacing values in the type scale.
- All padding, margin, gap, card height, thumbnail height, and border-radius pixel values.
- Glass fill opacities (`0.10` / `0.18`), backdrop-blur radii (`16px` / `20px`), border alpha (`0.22` / `0.26`), and top-edge highlight opacity.
- Input fill opacity, danger button RGBA values, and elevation box-shadow values.
- Ambient glow blob diameters (`~450px–540px`), blur radii (`130px–140px`), and exact offsets.
- Ticket notch radius (`12px`).
