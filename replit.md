# NIMO Spareparts & Automotives

A full-stack ecommerce web app for selling automotive spare parts and accessories. Customer storefront + admin dashboard, backed by an Express + PostgreSQL API with JWT auth.

## Admin account

Admin account is created during database seeding (dev only).
Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` before running `pnpm exec tsx artifacts/api-server/src/seed.ts`.

Customers register and log in for real (no demo customer is seeded).

## Architecture

Monorepo (`pnpm` workspaces) with three artifacts and shared libraries.

### Artifacts
- `artifacts/shop` — React + Vite storefront and admin UI (preview path `/`).
  Product images live in `artifacts/shop/public/products/*.png` and are served at `/products/<file>.png`.
- `artifacts/api-server` — Node + Express 5 REST API (port 8080), mounted at `/api`.
- `artifacts/mockup-sandbox` — design preview server (unused at runtime).

### Shared libraries (`lib/`)
- `lib/db` — Drizzle ORM schema and client. Tables: `users`, `products`, `orders`, `order_items`, `site_settings`, `order_messages`, `page_visits`.
- `lib/api-spec` — OpenAPI 3 spec (source of truth) + Orval codegen config.
- `lib/api-zod` — Zod request/response schemas (generated from OpenAPI).
- `lib/api-client-react` — TanStack Query hooks (generated from OpenAPI). Custom fetch reads `localStorage["shop_token"]` and injects `Authorization: Bearer <token>` automatically in the browser.

### Backend
- **Auth**: JWT signed with `SESSION_SECRET`, 7-day TTL. Bearer token in `Authorization` header. Middlewares: `tryAuth` (always), `requireAuth`, `requireAdmin`.
- **Passwords**: hashed with `bcryptjs` (bcrypt is externalized in the bundler).
- **Routes**:
  - `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
  - `GET /api/products` (?search=), `GET /api/products/featured`, `GET /api/products/:id`
  - `GET /api/orders` (own), `GET /api/orders/:id`, `POST /api/orders`
  - Admin: `POST/PATCH/DELETE /api/admin/products[/:id]`, `GET /api/admin/orders`, `PATCH /api/admin/orders/:id/status`, `GET /api/admin/stats`, `GET/PUT /api/admin/settings`, `GET /api/admin/analytics`
  - Profile: `PATCH /api/auth/me` (change email/password, returns fresh token)
  - Settings: `GET /api/settings/public` (public contact/social/hero)
  - Order chat: `GET/POST /api/orders/:id/messages` (5s polling on client)
  - Analytics: `POST /api/analytics/visit` (tracks every route navigation)

### Frontend
- **Routing**: wouter, base path = `import.meta.env.BASE_URL`.
- **State**: `AuthContext` (token + user in localStorage), `CartContext` (items in localStorage, no cart endpoint).
- **Pages**:
  - Customer: `/`, `/products/:id`, `/cart`, `/checkout`, `/login`, `/register`, `/account`, `/orders/:id`
  - Admin (role=`admin`): `/admin`, `/admin/products`, `/admin/orders`, `/admin/analytics`, `/admin/settings`, `/admin/profile`. Hidden entry: 4 quick clicks on the **ALPH** text in the footer copyright line opens `/admin/login` (a black-themed admin sign-in screen that rejects non-admin accounts).
  - Public: `/privacy`, `/terms`, `/order-confirmation/:id` (post-checkout receipt with order#, tracking#, ETA = createdAt + 5 days, and a 4-stage timeline pending → processing → shipped → delivered).
  - Order statuses now: `pending | processing | shipped | delivered | cancelled`.
- **UI**: shadcn/ui + Tailwind + framer-motion. Warm cream + forest-green palette.
- **Guards**: `ProtectedRoute` (auth), `AdminRoute` (role).

## Workflow

To regenerate API hooks after editing `lib/api-spec/openapi.yaml`:
```
pnpm --filter @workspace/api-spec run codegen
```

To push schema changes:
```
pnpm --filter @workspace/db run push
```

To re-seed (truncates products + orders + non-admin users, then reinserts the catalog):
```
cd artifacts/api-server && pnpm exec tsx src/seed.ts
```

## Environment variables
- `DATABASE_URL` — PostgreSQL connection (provisioned).
- `SESSION_SECRET` — JWT signing secret (already configured).
- `ADMIN_EMAIL` — Admin account email used by the seed script.
- `ADMIN_PASSWORD` — Admin account password used by the seed script.
