# API (`apps/api`)

Hono backend server running on Node.js with **Better Auth** (email/password), **Drizzle ORM** (`@repo/db`), **Zod**, and `dotenv`.

## Development

From the workspace root (with PostgreSQL running via `pnpm docker:db` and `.env` configured):

```bash
pnpm api:dev
```

Server listens on `http://localhost:8000` (configurable via `PORT`).

## Endpoints

| Route         | Auth     | Description                                       |
| :------------ | :------- | :------------------------------------------------ |
| `GET /health` | Public   | Healthcheck (`{ "status": "ok" }`)                |
| `/api/auth/*` | Public   | Better Auth endpoints (sign-up, sign-in, session) |
| `GET /users`  | Required | Lists registered users from PostgreSQL            |

## Structure

```text
apps/api/src/
├── env.ts                 # Loads root .env via dotenv
├── index.ts               # Hono app, CORS, /health, /api/auth/*, and route mounts
├── lib/auth.ts            # Better Auth instance (Drizzle pg adapter)
├── middleware/auth.ts     # sessionMiddleware & requireAuth (401)
├── modules/users/         # Users router
└── utils/api-client.ts    # Typed Hono RPC client (createApiClient)
```

## Build & Production

```bash
pnpm --filter api build
pnpm --filter api start
```

For containerized production builds, see [`Dockerfile`](./Dockerfile) and root [`docker-compose.prod.yml`](../../docker-compose.prod.yml).
