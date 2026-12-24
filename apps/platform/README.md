# Platform (`apps/platform`)

React 19 + Vite + TanStack Router (file-based routing) dashboard frontend styled with Tailwind CSS v4 and shared shadcn/ui components from `@repo/ui`.

## Development

From the workspace root:

```bash
pnpm platform:dev
```

App runs on `http://localhost:3000`. Set `VITE_API_URL` if `apps/api` is not on `http://localhost:8000`.

## Routes

```text
apps/platform/src/routes/
├── __root.tsx             # Root outlet & TanStack Devtools
├── login.tsx              # /login (Better Auth email/password sign-in)
├── register.tsx           # /register (Better Auth email/password sign-up)
├── _dashboard.tsx         # Authenticated sidebar-07 layout (AppSidebar + NavUser + Breadcrumb)
└── _dashboard/
    ├── index.tsx          # / — Dashboard overview
    ├── users.tsx          # /users — User Management (fetches GET /users)
    └── profile.tsx        # /profile — Account profile (via NavUser footer dropdown)
```

After adding or renaming route files, regenerate `routeTree.gen.ts`:

```bash
pnpm --filter platform generate-routes
```

## UI Components

Base UI primitives live in `packages/ui` (`@repo/ui`). Add new shadcn/ui components from the repo root:

```bash
pnpm ui:add <component>
```

Then export them from `packages/ui/src/index.ts`.

## Build & Production

```bash
pnpm --filter platform build
```

For containerized production builds (served via Nginx with SPA routing), see [`Dockerfile`](./Dockerfile) and [`nginx.conf`](./nginx.conf).
