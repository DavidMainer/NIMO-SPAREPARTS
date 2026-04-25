# Lumen & Co. — Curated Home Essentials Shop

A full-stack ecommerce web app: customer storefront + admin dashboard, backed by an Express + PostgreSQL API with JWT auth.

## Demo accounts

Seeded automatically on `pnpm exec tsx artifacts/api-server/src/seed.ts`:

- **Admin** — `admin@lumenco.shop` / `admin123`
- **Customer** — `demo@lumenco.shop` / `demo1234`

## Architecture

Monorepo (`pnpm` workspaces), with three artifacts and several shared libraries.

### Artifacts
- `artifacts/shop` — React + Vite storefront and admin UI (preview path `/`).
- `artifacts/api-server` — Node + Express 5 REST API (port 8080), mounted at `/api`.
- `artifacts/mockup-sandbox` — design preview server (unused at runtime).

### Shared libraries (`lib/`)
- `lib/db` — Drizzle ORM schema and client. Tables: `users`, `products`, `orders`, `order_items`.
- `lib/api-spec` — OpenAPI 3 spec (source of truth) + Orval codegen config.
- `lib/api-zod` — Zod request/response schemas (generated from OpenAPI).
- `lib/api-client-react` — TanStack Query hooks (generated from OpenAPI). Custom fetch reads `localStorage["shop_token"]` and injects `Authorization: Bearer <token>` automatically in the browser.

### Backend
- **Auth**: JWT signed with `SESSION_SECRET`, 7-day TTL. Bearer token in `Authorization` header. Routes: `tryAuth` (always), `requireAuth`, `requireAdmin`.
- **Passwords**: hashed with `bcryptjs` (bcrypt is externalized in the bundler).
- **Routes**:
  - `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
  - `GET /api/products` (?search=), `GET /api/products/featured`, `GET /api/products/:id`
  - `GET /api/orders` (own), `GET /api/orders/:id`, `POST /api/orders`
  - Admin: `POST/PATCH/DELETE /api/admin/products[/:id]`, `GET /api/admin/orders`, `PATCH /api/admin/orders/:id/status`, `GET /api/admin/stats`

### Frontend
- **Routing**: wouter, base path = `import.meta.env.BASE_URL`.
- **State**: `AuthContext` (token + user in localStorage), `CartContext` (items in localStorage, no cart endpoint).
- **Pages**:
  - Customer: `/`, `/products/:id`, `/cart`, `/checkout`, `/login`, `/register`, `/account`, `/orders/:id`
  - Admin (role=`admin`): `/admin`, `/admin/products`, `/admin/orders`
- **UI**: shadcn/ui + Tailwind + framer-motion. Warm sage/forest-green palette.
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

To re-seed:
```
cd artifacts/api-server && pnpm exec tsx src/seed.ts
```

## Environment variables
- `DATABASE_URL` — PostgreSQL connection (provisioned).
- `SESSION_SECRET` — JWT signing secret (already configured).
