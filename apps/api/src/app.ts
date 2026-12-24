import { Scalar } from "@scalar/hono-api-reference";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { secureHeaders } from "hono/secure-headers";
import { describeRoute, openAPIRouteHandler, resolver } from "hono-openapi";
import { createLogger } from "logger";
import { z } from "zod";
import { env } from "./env.js";
import { auth } from "./lib/auth.js";
import { userRouter } from "./modules/users/router.js";

const logger = createLogger({ prefix: "API" });

const healthResponseSchema = z.object({
  status: z.literal("ok"),
});

export const app = new Hono()
  .use("*", secureHeaders())
  .use("*", async (c, next) => {
    const start = Date.now();
    await next();
    const duration = Date.now() - start;
    logger.info(`${c.req.method} ${c.req.path} ${c.res.status} (${duration}ms)`);
  })
  .use(
    "*",
    cors({
      origin: (origin) => (env.CORS_ORIGINS.includes(origin) ? origin : env.CORS_ORIGINS[0]),
      allowHeaders: ["Content-Type", "Authorization"],
      allowMethods: ["POST", "GET", "OPTIONS", "PUT", "PATCH", "DELETE"],
      credentials: true,
    }),
  )
  .get(
    "/health",
    describeRoute({
      tags: ["Health"],
      summary: "Health check",
      description: "Returns service health status.",
      responses: {
        200: {
          description: "API is healthy",
          content: {
            "application/json": {
              schema: resolver(healthResponseSchema),
            },
          },
        },
      },
    }),
    (c) => c.json({ status: "ok" }),
  )
  .on(["POST", "GET"], "/api/auth/*", (c) => auth.handler(c.req.raw))
  .route("/users", userRouter);

app
  .get(
    "/openapi.json",
    openAPIRouteHandler(app, {
      documentation: {
        info: {
          title: "Monorepo Template API",
          version: "1.0.0",
          description: "HTTP API built with Hono, Drizzle ORM, and Better Auth.",
        },
        servers: [{ url: env.BETTER_AUTH_URL, description: "API Server" }],
        components: {
          securitySchemes: {
            cookieAuth: {
              type: "apiKey",
              in: "cookie",
              name: "better-auth.session_token",
              description: "Session cookie issued by Better Auth.",
            },
          },
        },
      },
      exclude: ["/api/auth/*", "/docs", "/openapi.json"],
    }),
  )
  .get(
    "/docs",
    Scalar({
      pageTitle: "API Documentation",
      theme: "default",
      sources: [
        {
          title: "API",
          slug: "api",
          url: "/openapi.json",
          default: true,
        },
        {
          title: "Authentication",
          slug: "auth",
          url: "/api/auth/open-api/generate-schema",
        },
      ],
    }),
  );

app.notFound((c) => c.json({ error: "Not Found" }, 404));

app.onError((err, c) => {
  logger.error("Unhandled request error", err);
  return c.json({ error: "Internal Server Error" }, 500);
});

export type AppType = typeof app;
