import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";
import { config } from "./config";

const { Pool } = pg;

export type DatabaseClient = ReturnType<typeof drizzle>;

let pool: pg.Pool | undefined;
let db: DatabaseClient | undefined;

/**
 * Initialize database connection asynchronously
 */
export async function initializeDatabase() {
  if (config.databaseUrl) {
    const candidatePool = new Pool({ connectionString: config.databaseUrl });
    try {
      await candidatePool.query("SELECT 1");
      pool = candidatePool;
      db = drizzle(pool, { schema });
      console.log("✅ Database connected to Supabase PostgreSQL");
    } catch (err) {
      console.warn(
        "⚠️ Could not reach Supabase PostgreSQL, falling back to MockStorage.",
        err instanceof Error ? err.message : err,
      );
      await candidatePool.end();
    }
  } else {
    console.warn(
      "⚠️ DATABASE_URL not set. Running in development mode with MockStorage.",
    );
    console.warn("    To use Supabase: Create .env.local with DATABASE_URL");
    console.warn("    See BACKEND_SETUP.md for instructions.");
  }
}

export { pool, db };
