/**
 * Environment and configuration utilities
 * Handles .env loading and validation
 */

import { dirname, join } from "path";
import { existsSync, readFileSync } from "fs";

interface Config {
  databaseUrl: string | undefined;
  nodeEnv: string;
  port: number;
  host: string;
  isDevelopment: boolean;
  isProduction: boolean;
}

/**
 * Load and validate environment configuration
 */
export function loadConfig(): Config {
  // Try loading .env.local for development
  // In production, env vars should be set directly
  // In development, look for .env.local in the project root
  const envPath = join(process.cwd(), ".env.local");
  if (existsSync(envPath)) {
    const envContent = readFileSync(envPath, "utf-8");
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

  const nodeEnv = process.env.NODE_ENV || "development";
  const port = parseInt(process.env.PORT || "5000", 10);
  const host = process.env.HOST || "localhost";

  return {
    databaseUrl: process.env.DATABASE_URL,
    nodeEnv,
    port,
    host,
    isDevelopment: nodeEnv !== "production",
    isProduction: nodeEnv === "production",
  };
}

export const config = loadConfig();
