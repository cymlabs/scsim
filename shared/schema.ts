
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
  logNumber: text("log_number"), // 12 character code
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

// === BASE SCHEMAS ===
export const insertTargetSchema = createInsertSchema(targets).omit({ id: true, createdAt: true });
export const insertBreachSchema = createInsertSchema(breaches).omit({ id: true, createdAt: true });
export const insertTransactionSchema = createInsertSchema(transactions).omit({ id: true, timestamp: true });
export const insertLogSchema = createInsertSchema(logs).omit({ id: true, timestamp: true });

// === EXPLICIT API CONTRACT TYPES ===
export type Target = typeof targets.$inferSelect;
export type Breach = typeof breaches.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type Log = typeof logs.$inferSelect;

export type CreateTargetRequest = z.infer<typeof insertTargetSchema>;
export type UpdateTargetRequest = Partial<CreateTargetRequest>;
export type CreateBreachRequest = z.infer<typeof insertBreachSchema>;
export type CreateTransactionRequest = z.infer<typeof insertTransactionSchema>;
