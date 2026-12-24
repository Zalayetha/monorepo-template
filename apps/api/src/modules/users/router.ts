import { db, desc, user } from "@repo/db";
import { Hono } from "hono";
import { describeRoute, resolver } from "hono-openapi";
import { createLogger } from "logger";
import { requireAuth, sessionMiddleware, type AuthVariables } from "../../middleware/auth.js";
import { unauthorizedErrorSchema, userListSchema } from "./schema.js";

const logger = createLogger({ prefix: "API:Users" });

export const userRouter = new Hono<{ Variables: AuthVariables }>()
  .use("*", sessionMiddleware, requireAuth)
  .get(
    "/",
    describeRoute({
      tags: ["Users"],
      summary: "List users",
      description: "Returns all registered users ordered by creation date descending.",
      security: [{ cookieAuth: [] }],
      responses: {
        200: {
          description: "List of users",
          content: {
            "application/json": {
              schema: resolver(userListSchema),
            },
          },
        },
        401: {
          description: "Authentication required",
          content: {
            "application/json": {
              schema: resolver(unauthorizedErrorSchema),
            },
          },
        },
      },
    }),
    async (c) => {
      logger.info("Fetching all users");
      const rows = await db
        .select({
          id: user.id,
          name: user.name,
          email: user.email,
          emailVerified: user.emailVerified,
          createdAt: user.createdAt,
        })
        .from(user)
        .orderBy(desc(user.createdAt));

      return c.json(rows);
    },
  );
