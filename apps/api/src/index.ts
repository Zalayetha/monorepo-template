import "./env.js";
import { serve } from "@hono/node-server";
import { Scalar } from "@scalar/hono-api-reference";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { describeRoute, openAPIRouteHandler, resolver } from "hono-openapi";
import { z } from "zod";
import { auth } from "./lib/auth.js";
import { userRouter } from "./modules/users/router.js";

const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const port = Number(process.env.PORT) || 8000;
const baseUrl = process.env.BETTER_AUTH_URL ?? `http://localhost:${port}`;

const healthResponseSchema = z.object({
  status: z.literal("ok"),
});

const app = new Hono()
  .use(
    "*",
    cors({
      origin: (origin) => (allowedOrigins.includes(origin) ? origin : allowedOrigins[0]),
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
        servers: [{ url: baseUrl, description: "API Server" }],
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

export type AppType = typeof app;

serve(
  {
    fetch: app.fetch,
    port,
    hostname: "0.0.0.0",
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
