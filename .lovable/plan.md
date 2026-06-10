# Rohang Computer — Admin Panel Plan

A secure, mobile-friendly admin dashboard to manage the entire website (services, gallery, orders, content, settings) without touching code.

---

## 1. Authentication & Access

- **Login** at `/admin/login` — email + password via Lovable Cloud auth.
- **Role-based access**: single `admin` role stored in a separate `user_roles` table (never on profile).
- **Protected routes**: `<AdminGuard>` wrapper redirects non-admins to login.
- **Session**: `onAuthStateChange` listener + `getUser()` for trusted checks.
- Logout button in admin sidebar.

---

## 2. Layout / Shell

Shadcn `Sidebar` with `collapsible="icon"`, top header with page title + user menu.

```text
┌──────────────────────────────────────────────┐
│ ☰  Rohang Admin            🔔  👤 Logout     │
├──────┬───────────────────────────────────────┤
│ 📊   │                                       │
│ 📦   │            Main content               │
│ 🖼️   │         (page-specific)               │
│ 🧾   │                                       │
│ ⚙️   │                                       │
└──────┴───────────────────────────────────────┘
```

Sidebar items: Dashboard · Orders · Services · Gallery · Reviews · Pages · Media · Settings · Users.

---

## 3. Pages / Modules

### a) Dashboard (`/admin`)
- Stat cards: New orders today, Pending orders, Total services, Total gallery items.
- Recent 10 orders table with quick status update.
- Quick links: "Add Service", "Add Gallery item", "View Site".

### b) Orders (`/admin/orders`)
- Table: customer, service, qty, phone, status, date.
- Filters: status (new / in-progress / delivered / cancelled), date range, search.
- Detail drawer: full customer info, design files preview, internal notes, status timeline.
- Actions: change status, call/WhatsApp customer (deep link), delete.

### c) Services (`/admin/services`)
- List grid with thumbnail, name, category, priceFrom, featured toggle.
- Create/Edit form: name, slug (auto), category dropdown, short/long desc, emoji, image upload, priceFrom, options (tag input), `isFeatured` switch.
- Reorder via drag handle.

### d) Gallery (`/admin/gallery`)
- Masonry grid. Bulk upload (WebP-compressed). Each item: title, category, image.
- Multi-select delete, category filter.

### e) Reviews (`/admin/reviews`)
- List of customer testimonials (name, rating, service, location, text, optional photo).
- Add / Edit / Hide / Delete.

### f) Pages (`/admin/pages`)
- Edit static page content: About, Contact info, FAQ (q/a list with add/remove rows), Home hero text & stats.
- Rich text via simple textarea (Bangla + English fields side-by-side).

### g) Media Library (`/admin/media`)
- All uploaded images in one place, copy URL, delete unused.

### h) Settings (`/admin/settings`)
- Business info: name, tagline, phone, alt phone, WhatsApp, Messenger URL, email, address, Facebook URL.
- Social links, payment badges shown on homepage.
- Theme toggle defaults, default language.

### i) Users (`/admin/users`) — owner only
- List admin users, invite new admin by email, assign/revoke `admin` role.

---

## 4. Database (Lovable Cloud)

New tables (all with strict RLS — only `admin` role can write; public can read where needed):

| Table | Purpose |
| --- | --- |
| `profiles` | Display name / avatar per user (FK → auth.users) |
| `user_roles` | `(user_id, role)` — role enum: `admin`, `owner` |
| `services` | Replaces static `services` array |
| `gallery_items` | Replaces static gallery array |
| `reviews` | Replaces static reviews |
| `faqs` | Q/A list |
| `site_settings` | Single-row key/value or JSON for business info |
| `orders` | Customer orders from `/order` form |
| `media` | Uploaded files metadata |

All write policies use a `has_role(auth.uid(), 'admin')` security-definer function.

---

## 5. Frontend Refactor

- Replace imports from `src/data/rcContent.ts` with React Query hooks reading from Supabase.
- Keep `rcContent.ts` as fallback seed data on first deploy.
- Add `useServices()`, `useGallery()`, `useReviews()`, `useSettings()` hooks.

---

## 6. Build Order (suggested)

1. Auth + `admin` role + `AdminGuard` + admin shell with sidebar.
2. Dashboard skeleton + Settings page (smallest end-to-end slice).
3. Services CRUD + frontend hook swap.
4. Gallery CRUD + media uploads (Lovable Cloud storage, WebP).
5. Orders table + `/order` form wired to DB.
6. Reviews + FAQ + Pages content editor.
7. Users management + polish.

---

## Technical Notes

- Stack: React + Vite + Tailwind + shadcn (already in project).
- Backend: Lovable Cloud (Supabase) — auth, DB, storage.
- Image uploads compressed to WebP 82% before upload.
- All forms use `react-hook-form` + `zod`.
- Tables use TanStack Table for sort/filter/pagination.
- Toasts via existing `sonner`.
- Mobile-friendly: sidebar collapses to offcanvas under `md`.

---

**Next step:** approve this plan, then I will start with Step 1 (auth + admin shell). Before writing auth code I will confirm: do you want admin profile data (name/avatar) stored, or just email-based admins?
