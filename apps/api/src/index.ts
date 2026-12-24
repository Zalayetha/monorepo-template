import "./env.js";
import { serve } from "@hono/node-server";
import { pool } from "@repo/db";
import { createLogger } from "logger";
import { app } from "./app.js";
import { env } from "./env.js";

export type { AppType } from "./app.js";

const logger = createLogger({ prefix: "API" });

const server = serve(
  {
    fetch: app.fetch,
    port: env.PORT,
    hostname: "0.0.0.0",
  },
  (info) => {
    logger.info(`Server is running on http://localhost:${info.port}`);
  },
);

let isShuttingDown = false;

function shutdown(signal: string) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  logger.info(`Received ${signal}, shutting down gracefully...`);

  server.close(async () => {
    try {
      await pool.end();
      logger.info("Database pool closed");
      process.exit(0);
    } catch (err) {
      logger.error("Error closing database pool", err);
      process.exit(1);
    }
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
