/**
 * Direct SQL migration executor
 * Runs SQL directly without Drizzle's migrator
 */

import pg from "pg";
import fs from "fs";
import path from "path";

const { Pool } = pg;

// Load .env.local
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  const lines = envContent.split("\n");
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const [key, ...valueParts] = trimmed.split("=");
      const value = valueParts.join("=");
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  });
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("❌ DATABASE_URL is not set");
    process.exit(1);
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });

  try {
    console.log("⏳ Connecting to database...");
    const client = await pool.connect();
    console.log("✅ Connected");

    // Read and execute migration SQL
    const migrationFile = path.resolve(process.cwd(), "migrations", "0000_mighty_krakoa.sql");
    const sql = fs.readFileSync(migrationFile, "utf-8");

    console.log("⏳ Executing migration...");
    await client.query(sql);
    console.log("✅ Migration executed successfully");

    client.release();
  } catch (err) {
    console.error("❌ Error:", err instanceof Error ? err.message : err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
