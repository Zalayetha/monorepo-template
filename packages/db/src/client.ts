import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema/index.js";

export function createDb(connectionString = process.env.DATABASE_URL) {
  const pool = new Pool({ connectionString });
  return drizzle({ client: pool, schema });
}

export type Database = ReturnType<typeof createDb>;

export const db = createDb();
