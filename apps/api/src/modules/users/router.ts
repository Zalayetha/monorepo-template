import { db, desc, eq, user } from "@repo/db";
import { Hono } from "hono";
import { describeRoute, resolver, validator } from "hono-openapi";
import { createLogger } from "logger";
import { auth } from "../../lib/auth.js";
import { requireAuth, sessionMiddleware, type AuthVariables } from "../../middleware/auth.js";
import {
  createUserSchema,
  deleteUserResponseSchema,
  errorSchema,
  updateUserSchema,
  userIdParamSchema,
  userListSchema,
  userSchema,
} from "./schema.js";

const logger = createLogger({ prefix: "API:Users" });

const userColumns = {
  id: user.id,
  name: user.name,
  email: user.email,
  emailVerified: user.emailVerified,
  createdAt: user.createdAt,
};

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
              schema: resolver(errorSchema),
            },
          },
        },
      },
    }),
    async (c) => {
      logger.info("Fetching all users");
      const rows = await db.select(userColumns).from(user).orderBy(desc(user.createdAt));

      return c.json(rows, 200);
    },
  )
  .post(
    "/",
    describeRoute({
      tags: ["Users"],
      summary: "Create user",
      description: "Creates a new user account with email and password.",
      security: [{ cookieAuth: [] }],
      responses: {
        201: {
          description: "User created",
          content: {
            "application/json": {
              schema: resolver(userSchema),
            },
          },
        },
        400: {
          description: "Validation error",
          content: {
            "application/json": {
              schema: resolver(errorSchema),
            },
          },
        },
        401: {
          description: "Authentication required",
          content: {
            "application/json": {
              schema: resolver(errorSchema),
            },
          },
        },
        409: {
          description: "Email already in use",
          content: {
            "application/json": {
              schema: resolver(errorSchema),
            },
          },
        },
      },
    }),
    validator("json", createUserSchema),
    async (c) => {
      const { name, email, password } = c.req.valid("json");
      const normalizedEmail = email.toLowerCase();

      const existing = await db
        .select({ id: user.id })
        .from(user)
        .where(eq(user.email, normalizedEmail))
        .limit(1);

      if (existing.length > 0) {
        return c.json({ error: "A user with this email already exists" }, 409);
      }

      logger.info(`Creating user ${normalizedEmail}`);
      const created = await auth.api.signUpEmail({
        body: {
          name,
          email: normalizedEmail,
          password,
        },
      });

      const [row] = await db
        .select(userColumns)
        .from(user)
        .where(eq(user.id, created.user.id))
        .limit(1);

      if (!row) {
        return c.json({ error: "Failed to load created user" }, 500);
      }

      return c.json(row, 201);
    },
  )
  .patch(
    "/:id",
    describeRoute({
      tags: ["Users"],
      summary: "Update user",
      description: "Updates a user's display name and/or email address.",
      security: [{ cookieAuth: [] }],
      responses: {
        200: {
          description: "User updated",
          content: {
            "application/json": {
              schema: resolver(userSchema),
            },
          },
        },
        400: {
          description: "Validation error",
          content: {
            "application/json": {
              schema: resolver(errorSchema),
            },
          },
        },
        401: {
          description: "Authentication required",
          content: {
            "application/json": {
              schema: resolver(errorSchema),
            },
          },
        },
        404: {
          description: "User not found",
          content: {
            "application/json": {
              schema: resolver(errorSchema),
            },
          },
        },
        409: {
          description: "Email already in use",
          content: {
            "application/json": {
              schema: resolver(errorSchema),
            },
          },
        },
      },
    }),
    validator("param", userIdParamSchema),
    validator("json", updateUserSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const body = c.req.valid("json");

      const [target] = await db.select(userColumns).from(user).where(eq(user.id, id)).limit(1);
      if (!target) {
        return c.json({ error: "User not found" }, 404);
      }

      const nextEmail = body.email?.toLowerCase();
      if (nextEmail && nextEmail !== target.email) {
        const conflict = await db
          .select({ id: user.id })
          .from(user)
          .where(eq(user.email, nextEmail))
          .limit(1);
        if (conflict.length > 0) {
          return c.json({ error: "A user with this email already exists" }, 409);
        }
      }

      logger.info(`Updating user ${id}`);
      const [updated] = await db
        .update(user)
        .set({
          ...(body.name !== undefined ? { name: body.name } : {}),
          ...(nextEmail !== undefined ? { email: nextEmail } : {}),
        })
        .where(eq(user.id, id))
        .returning(userColumns);

      return c.json(updated, 200);
    },
  )
  .delete(
    "/:id",
    describeRoute({
      tags: ["Users"],
      summary: "Delete user",
      description: "Deletes a user account. Users cannot delete their own active account.",
      security: [{ cookieAuth: [] }],
      responses: {
        200: {
          description: "User deleted",
          content: {
            "application/json": {
              schema: resolver(deleteUserResponseSchema),
            },
          },
        },
        400: {
          description: "Cannot delete own account",
          content: {
            "application/json": {
              schema: resolver(errorSchema),
            },
          },
        },
        401: {
          description: "Authentication required",
          content: {
            "application/json": {
              schema: resolver(errorSchema),
            },
          },
        },
        404: {
          description: "User not found",
          content: {
            "application/json": {
              schema: resolver(errorSchema),
            },
          },
        },
      },
    }),
    validator("param", userIdParamSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const currentUser = c.get("user");

      if (currentUser?.id === id) {
        return c.json({ error: "You cannot delete your own account" }, 400);
      }

      logger.info(`Deleting user ${id}`);
      const deleted = await db.delete(user).where(eq(user.id, id)).returning({ id: user.id });

      if (deleted.length === 0) {
        return c.json({ error: "User not found" }, 404);
      }

      return c.json({ deleted: true as const, id }, 200);
    },
  );
