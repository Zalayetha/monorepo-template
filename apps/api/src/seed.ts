import "./env.js";
import { db, eq, pool, user } from "@repo/db";
import { createLogger } from "logger";
import { auth } from "./lib/auth.js";

const logger = createLogger({ prefix: "DB:Seed" });

const seedUser = {
  name: process.env.SEED_USER_NAME ?? "Admin User",
  email: process.env.SEED_USER_EMAIL ?? "admin@example.com",
  password: process.env.SEED_USER_PASSWORD ?? "Password123!",
};

async function main() {
  const existing = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, seedUser.email))
    .limit(1);

  if (existing.length > 0) {
    logger.info(`Seed user "${seedUser.email}" already exists, skipping.`);
    return;
  }

  await auth.api.signUpEmail({
    body: {
      name: seedUser.name,
      email: seedUser.email,
      password: seedUser.password,
    },
  });

  logger.info(`Seeded user "${seedUser.email}" successfully.`);
}

try {
  await main();
} finally {
  await pool.end();
}
