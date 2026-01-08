
import { pgTable, text, serial, integer, boolean, timestamp, jsonb, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TARGET ACCOUNTS ===
export const targets = pgTable("targets", {
  id: serial("id").primaryKey(),
  username: text("username").notNull(),
  displayName: text("displayName"),
  platform: text("platform").notNull(), // 'snapchat', 'instagram', etc.
  avatarUrl: text("avatar_url"),
  publicInfo: jsonb("public_info"),
  status: text("status").notNull().default("found"), // found, armed, breaching, error, completed
  logNumber: text("log_number").unique(), // 12 character code
  createdAt: timestamp("created_at").defaultNow(),
});

// === BREACH OPERATIONS ===
export const breaches = pgTable("breaches", {
  id: serial("id").primaryKey(),
  targetId: integer("target_id").references(() => targets.id),
  type: text("type").notNull(), // 'FULL_OWN', 'ANON_ACC'
  paymentStatus: text("payment_status").notNull().default("pending"),
  progress: integer("progress").default(0),
  errorCode: text("error_code"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === TRANSACTION LEDGER (The Treasury) ===
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  platform: text("platform").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

// === SYSTEM LOGS ===
export const logs = pgTable("logs", {
  id: serial("id").primaryKey(),
  targetId: integer("target_id").references(() => targets.id),
  message: text("message").notNull(),
  level: text("level").notNull().default("info"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// === SCHEMAS ===
export const insertTargetSchema = createInsertSchema(targets).omit({ id: true, createdAt: true, logNumber: true });
export const insertBreachSchema = createInsertSchema(breaches).omit({ id: true, createdAt: true });
export const insertTransactionSchema = createInsertSchema(transactions).omit({ id: true, timestamp: true });
export const insertLogSchema = createInsertSchema(logs).omit({ id: true, timestamp: true });

// === TYPES ===
export type Target = typeof targets.$inferSelect;
export type Breach = typeof breaches.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type Log = typeof logs.$inferSelect;
