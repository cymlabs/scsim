#!/usr/bin/env node

/**
 * Quick setup script for Supabase integration
 *
 * Usage: npx tsx script/setup-db.ts
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import readline from "readline";
import { spawn } from "child_process";
import { Pool } from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const envPath = path.join(rootDir, ".env.local");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(query, resolve);
  });
}

async function main() {
  try {
    console.log("\nSupabase Database Setup");
    console.log("This script will help you configure your Supabase connection.\n");

    if (fs.existsSync(envPath)) {
      const override = await question(
        ".env.local already exists. Overwrite? (y/n): ",
      );
      if (override.trim().toLowerCase() !== "y") {
        console.log("Setup cancelled.");
        return;
      }
    }

    const databaseUrl = await question(
      "Supabase Connection String (Settings → Database → Pooler URL):\n  > ",
    );

    if (!databaseUrl.startsWith("postgresql://")) {
      throw new Error("Invalid connection string. Must start with 'postgresql://'");
    }

    const nodeEnv =
      (await question("Environment (development/production) [development]: "))
        .trim() || "development";
    const port = (await question("Port [5000]: ")).trim() || "5000";
    const host = (await question("Host [localhost]: ")).trim() || "localhost";

    const envContent = `# Supabase PostgreSQL Connection
DATABASE_URL=${databaseUrl}

# Environment
NODE_ENV=${nodeEnv}
PORT=${port}
HOST=${host}
`;

    fs.writeFileSync(envPath, envContent.trim() + "\n");
    console.log("\n.env.local created successfully!\n");

    console.log("Testing Supabase connection...");
    const pool = new Pool({ connectionString: databaseUrl });
    try {
      await pool.query("SELECT 1");
      console.log("Connection successful.\n");
    } catch (err) {
      console.error("Connection failed:", err instanceof Error ? err.message : err);
      console.log(
        "\nIf you see DNS errors, verify the host and that network access is allowed.",
      );
      throw new Error("Supabase connection failed");
    } finally {
      await pool.end();
    }

    const runMigrations = (await question("Run migrations now? (y/n) [y]: "))
      .trim()
      .toLowerCase();
    if (runMigrations !== "n") {
      console.log("\nRunning migrations...");
      await new Promise<void>((resolve, reject) => {
        const migrate = spawn("npm", ["run", "db:migrate"], { cwd: rootDir, stdio: "inherit" });
        migrate.on("close", (code) => {
          if (code === 0) {
            resolve();
          } else {
            reject(new Error("Migration failed"));
          }
        });
      });
      console.log("Migrations completed.\n");
    }

    console.log("Setup complete!");
    console.log("Next steps:");
    console.log("  1. npm run dev          # Start development server");
    console.log("  2. Open http://localhost:5000");
    console.log("  3. npm run db:studio    # View schema in Drizzle Studio\n");
  } finally {
    rl.close();
  }
}

}

main().catch((err) => {
  console.error("Setup failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
