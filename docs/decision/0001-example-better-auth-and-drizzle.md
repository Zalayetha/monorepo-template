# ADR-0001: Use Better Auth with Drizzle ORM and PostgreSQL

- **Status:** `accepted`
- **Date:** 2026-01-15
- **Deciders:** Engineering Team
- **Supersedes / Superseded by:** N/A

> **Example ADR:** Use this file as a reference for filling out [`0000-template.md`](./0000-template.md). Replace or remove it when starting your own project.

---

## Context

The monorepo needs email/password authentication with persistent sessions shared between `apps/api` (Hono) and `apps/platform` (React + TanStack Router), backed by PostgreSQL (`@repo/db`). We want full ownership of user and session data without vendor lock-in.

## Decision

We will use **Better Auth** mounted on `apps/api` (`/api/auth/*`) with its official **Drizzle ORM** PostgreSQL adapter (`@repo/db`) and **React client** (`better-auth/react`) in `apps/platform`.

## Options Considered

1. **Better Auth + Drizzle ORM (Chosen)**
   - Pros: Self-hosted, first-class Hono/Drizzle/React support, CLI schema generation, extensible plugin ecosystem.
   - Cons: Requires managing `BETTER_AUTH_SECRET`, cookie CORS config, and DB migrations ourselves.
2. **Managed Auth Provider (e.g., Clerk / Auth0)**
   - Pros: Fast UI drop-in, zero auth infrastructure to operate.
   - Cons: External dependency, pricing scales with MAUs, user data lives outside Postgres.
3. **Custom JWT + bcrypt implementation**
   - Pros: Zero third-party auth dependencies.
   - Cons: High security surface area (CSRF, session revocation, rotation, password reset) to build and maintain manually.

## Consequences

### Positive

- User, session, and account tables live directly in PostgreSQL and join cleanly with application tables via Drizzle.
- Typed session middleware (`sessionMiddleware` / `requireAuth`) protects Hono endpoints with cookie-based auth.

### Negative / Trade-offs

- Cross-origin local development (`:3000` → `:8000`) requires explicit `CORS_ORIGIN` and `credentials: true` on both server and client.
- CI E2E tests require a PostgreSQL service container and schema push before running Playwright.

### Follow-up Actions

- [x] Generate Drizzle auth schema into `packages/db/src/schema/auth.ts`
- [x] Mount `/api/auth/*` and configure CORS in `apps/api`
- [x] Add `/login` and `/register` routes in `apps/platform`

## References

- [Better Auth Installation Docs](https://www.better-auth.com/docs/installation)
- [Drizzle ORM Docs](https://orm.drizzle.team/docs/overview)
