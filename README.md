# Monorepo Template

A full-stack TypeScript monorepo template built with **pnpm workspaces** and **Turborepo**, featuring a Hono API, React 19 + TanStack Router dashboard, Drizzle ORM with PostgreSQL 18, Better Auth (email/password), shared shadcn/ui (`@repo/ui`) components, Docker Compose (dev + prod), Oxlint/Oxfmt, and Playwright E2E tests.

---

## Repository Structure

```text
.
├── apps/
│   ├── api/                    # Hono API (Better Auth, Drizzle, Zod, port 8000)
│   ├── platform/               # React 19 + Vite + TanStack Router + Tailwind v4 (port 3000)
│   └── logger/                 # Shared structured logger package ("logger")
├── packages/
│   ├── db/                     # Drizzle ORM schema, migrations, and Postgres client (@repo/db)
│   └── ui/                     # Shared shadcn/ui (base-nova) component library (@repo/ui)
├── docs/
│   ├── decision/               # ADR template & Architecture Decision Records
│   ├── product/                # Product spec template & Product Decisions
│   └── README.md               # Documentation guidelines
├── e2e/                        # Playwright end-to-end tests
├── .github/workflows/ci.yml    # GitHub Actions CI (lint, format, typecheck, build, E2E)
├── docker-compose.yml          # Local dev: PostgreSQL 18 only
├── docker-compose.prod.yml     # Full stack: PostgreSQL 18 + API + Platform (Nginx)
├── turbo.json                  # Turborepo pipeline configuration
└── pnpm-workspace.yaml         # Workspace definition (apps/*, packages/*)
```

---

## Tech Stack

- **Monorepo & Tasks**: [pnpm Workspaces](https://pnpm.io/workspaces), [Turborepo](https://turbo.build/repo)
- **Backend (`apps/api`)**: [Hono](https://hono.dev/), [Better Auth](https://www.better-auth.com/), [Zod](https://zod.dev/), `@hono/node-server`, `dotenv`
- **Frontend (`apps/platform`)**: [React 19](https://react.dev/), [Vite](https://vitejs.dev/), [TanStack Router](https://tanstack.com/router), [Tailwind CSS v4](https://tailwindcss.com/)
- **Database (`packages/db`)**: [Drizzle ORM](https://orm.drizzle.team/), PostgreSQL 18 (`pg`)
- **UI Library (`packages/ui`)**: [shadcn/ui](https://ui.shadcn.com/) (`base-nova` / Base UI + Lucide icons)
- **Quality & Testing**: [Oxlint](https://oxc.rs/), [Oxfmt](https://oxc.rs/), [Husky](https://typicode.github.io/husky/), [Playwright](https://playwright.dev/)

---

## Getting Started

### Prerequisites

- **Node.js** `>= 22`
- **pnpm** `12.x` (`corepack enable`)
- **Docker** (for PostgreSQL or full containerized stack)

### Option 1: Local Development (DB in Docker, apps on host)

1. Install dependencies and copy environment variables:

   ```bash
   pnpm install
   cp .env.example .env
   ```

2. Start PostgreSQL 18 in Docker and push the schema:

   ```bash
   pnpm docker:db
   pnpm db:push
   ```

3. Start the API (`:8000`) and Platform (`:3000`):

   ```bash
   pnpm dev
   ```

### Option 2: Full Stack in Docker (Production)

Runs PostgreSQL 18, `apps/api`, and `apps/platform` (served via Nginx):

```bash
pnpm docker:prod
# Stop containers:
pnpm docker:prod:down
```

---

## Scripts

| Command                 | Description                                                     |
| :---------------------- | :-------------------------------------------------------------- |
| `pnpm dev`              | Build workspace packages and start `api` + `platform` via Turbo |
| `pnpm api:dev`          | Run `apps/api` dev server (`:8000`)                             |
| `pnpm platform:dev`     | Run `apps/platform` Vite dev server (`:3000`)                   |
| `pnpm build`            | Build all apps and packages via Turborepo                       |
| `pnpm typecheck`        | Typecheck all workspace packages via Turborepo                  |
| `pnpm lint`             | Run Oxlint across the repository                                |
| `pnpm format`           | Format all files with Oxfmt                                     |
| `pnpm format:check`     | Verify formatting with Oxfmt                                    |
| `pnpm db:generate`      | Generate Drizzle SQL migrations from `packages/db/src/schema`   |
| `pnpm db:migrate`       | Apply Drizzle migrations                                        |
| `pnpm db:push`          | Push schema directly to Postgres (local dev / CI)               |
| `pnpm db:studio`        | Open Drizzle Studio                                             |
| `pnpm ui:add <comp>`    | Add a shadcn/ui component into `packages/ui`                    |
| `pnpm docker:db`        | Start PostgreSQL 18 (`docker-compose.yml`)                      |
| `pnpm docker:db:down`   | Stop PostgreSQL 18                                              |
| `pnpm docker:prod`      | Build and start full stack (`docker-compose.prod.yml`)          |
| `pnpm docker:prod:down` | Stop full stack containers                                      |
| `pnpm test:e2e`         | Run Playwright E2E tests                                        |
| `pnpm test:e2e:ui`      | Open Playwright interactive UI                                  |

---

## Quality Gates & CI

- **Husky pre-commit** runs `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, and `pnpm build` before each commit.
- **GitHub Actions** ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml)) runs all static checks plus Playwright E2E tests against a PostgreSQL 18 service container.

---

## Documentation

See [`docs/README.md`](./docs/README.md) for how to write ADRs (`docs/decision/`) and product specs (`docs/product/`) using the included templates.
