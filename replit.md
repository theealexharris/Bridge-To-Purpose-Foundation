# Bridge to Purpose Foundation

A full-stack nonprofit web application for Bridge to Purpose Foundation — serving military veterans, individuals in recovery, formerly incarcerated individuals, and inner-city youth.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, served at /api)
- `pnpm --filter @workspace/bridge-app run dev` — run the frontend (served at /)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Optional env: `STRIPE_SECRET_KEY` — for live Stripe donations
- Optional env: `SESSION_SECRET` — JWT signing secret (defaults to a hardcoded dev value)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + TailwindCSS + Framer Motion + Wouter
- API: Express 5 + JWT auth (bcryptjs + jsonwebtoken)
- DB: PostgreSQL + Drizzle ORM
- Payments: Stripe (optional — falls back to demo mode if STRIPE_SECRET_KEY not set)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- **OpenAPI spec**: `lib/api-spec/openapi.yaml` — single source of truth for API contracts
- **DB schema**: `lib/db/src/schema/` — one file per domain (users, resources, events, donations, testimonials)
- **API routes**: `artifacts/api-server/src/routes/` — auth, users, resources, events, donations, testimonials, contact, admin
- **Auth middleware**: `artifacts/api-server/src/middlewares/auth.ts`
- **Frontend pages**: `artifacts/bridge-app/src/pages/`
- **Brand theme**: `artifacts/bridge-app/src/index.css` — full HSL color system
- **Auth token helper**: `artifacts/bridge-app/src/lib/auth.ts` (token key: `btpf_token`)

## Architecture decisions

- JWT stored in `localStorage` under key `btpf_token` — passed via Authorization: Bearer header through the `setAuthTokenGetter` hook in the API client
- Resources route `/resources/stats` is placed before `/resources/:id` to avoid Express treating "stats" as an ID param
- Stripe is optional — if `STRIPE_SECRET_KEY` is not set, donations are recorded in the DB as completed without a real checkout flow (demo mode)
- Admin user must be manually promoted via SQL: `UPDATE users SET role = 'admin' WHERE email = 'you@example.com';`
- Testimonials require admin approval before appearing publicly

## Product

Bridge to Purpose Foundation serves four underserved populations:
- **Military Veterans**: resources, career support, mental health, VA navigation
- **Individuals in Recovery**: sober living, peer support, treatment referrals
- **Formerly Incarcerated**: reentry housing, legal aid, second-chance employment
- **Inner-City Youth**: mentorship, after-school programs, leadership

Features: Public landing page, Resource Directory (14 categories), Events with registration, Stripe Donations, User Profiles, Role-based Dashboard (beneficiary/mentor/admin), Admin Panel

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run `pnpm run typecheck:libs` after any `lib/*` changes before checking artifact packages
- After each OpenAPI spec change, re-run codegen: `pnpm --filter @workspace/api-spec run codegen`
- The `/resources/stats` route must stay before `/resources/:id` in the Express router
- Stripe API version must match the installed package version — check with `node -e "const {API_VERSION} = require('./artifacts/api-server/node_modules/stripe'); console.log(API_VERSION)"`
- To create an admin user: `UPDATE users SET role = 'admin' WHERE email = 'your@email.com';` in the DB

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
