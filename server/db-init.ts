/**
 * Database initialization and setup utilities
 */

import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";
import path from "path";
import { fileURLToPath } from "url";
import * as schema from "@shared/schema";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Initialize database connection and run migrations if needed
 */
export async function initializeDatabase(databaseUrl: string) {
  const { Pool } = pg;
  const pool = new Pool({ connectionString: databaseUrl });

  try {
    // Test connection
    const result = await pool.query("SELECT NOW()");
    console.log("✅ Database connection verified");

    // Initialize Drizzle with migrator
    const db = drizzle(pool);

    // Run pending migrations
    console.log("⏳ Running pending migrations...");
    await migrate(db, {
      migrationsFolder: path.resolve(__dirname, "../migrations"),
    });
    console.log("✅ Migrations completed");

    return db;
  } catch (err) {
    console.error("❌ Database initialization failed:", err);
    throw err;
  }
}

/**
 * Get database connection string info (for logging)
 */
export function getDatabaseInfo(databaseUrl: string) {
  const url = new URL(databaseUrl);
  return {
    host: url.hostname,
    port: url.port,
    database: url.pathname.slice(1),
    user: url.username,
  };
}
