import { db, desc, user } from "@repo/db";
import { Hono } from "hono";
import { createLogger } from "logger";
import { requireAuth, sessionMiddleware, type AuthVariables } from "../../middleware/auth.js";

const logger = createLogger({ prefix: "API:Users" });

export const userRouter = new Hono<{ Variables: AuthVariables }>()
  .use("*", sessionMiddleware, requireAuth)
  .get("/", async (c) => {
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
  });
