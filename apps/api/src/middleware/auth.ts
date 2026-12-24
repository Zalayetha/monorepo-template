import { createMiddleware } from "hono/factory";
import { auth, type AuthSession } from "../lib/auth.js";

export type AuthVariables = {
  user: AuthSession["user"] | null;
  session: AuthSession["session"] | null;
};

export const sessionMiddleware = createMiddleware<{ Variables: AuthVariables }>(async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  c.set("user", session?.user ?? null);
  c.set("session", session?.session ?? null);
  await next();
});

export const requireAuth = createMiddleware<{ Variables: AuthVariables }>(async (c, next) => {
  const user = c.get("user");
  const session = c.get("session");
  if (!user || !session) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  await next();
});
