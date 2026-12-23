FROM node:22-alpine AS builder
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable
WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json tsconfig.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/logger/package.json apps/logger/package.json
COPY apps/platform/package.json apps/platform/package.json
COPY packages/db/package.json packages/db/package.json
COPY packages/ui/package.json packages/ui/package.json

RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile --filter platform... --filter api

COPY apps/api apps/api
COPY apps/logger apps/logger
COPY apps/platform apps/platform
COPY packages/ui packages/ui

ARG VITE_API_URL=http://localhost:8000
ENV VITE_API_URL=$VITE_API_URL

RUN pnpm --filter platform... build

FROM nginx:1.27-alpine AS runner
COPY apps/platform/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/apps/platform/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
