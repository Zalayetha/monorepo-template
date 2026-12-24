import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema/index.js";

export function createPool(connectionString = process.env.DATABASE_URL) {
  return new Pool({ connectionString });
}

export function createDb(poolInstance = createPool()) {
  return drizzle({ client: poolInstance, schema });
}

export const pool = createPool();
export const db = createDb(pool);

export type Database = ReturnType<typeof createDb>;
