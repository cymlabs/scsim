
import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === STATE MACHINE TYPES ===
export const SCENE_STATES = ["LOCATING", "ARMED", "RUNNING", "ERROR", "TREASURY"] as const;
export type SceneState = typeof SCENE_STATES[number];

export type StateEvent = 
  | { type: "VERIFY" }
  | { type: "ARM" }
  | { type: "EXECUTE" }
  | { type: "CRASH" }
  | { type: "RESET" }
  | { type: "JUMP_TO"; state: SceneState };

// === JOB QUEUE ===
export const jobs = pgTable("jobs", {
  id: serial("id").primaryKey(),
  source: text("source").notNull(), // 'wikimedia', 'inaturalist'
  query: text("query").notNull(),
  status: text("status").notNull().default("pending"), // pending, running, completed, failed
  progress: integer("progress").default(0),
  total: integer("total").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().$onUpdate(() => new Date()),
  // Movie Prop Fields
  targetUsername: text("target_username"),
  platform: text("platform"),
  targetName: text("target_name"),
  targetPhotoUrl: text("target_photo_url"),
  simulationState: text("simulation_state").default("LOCATING"), // LOCATING, ARMED, RUNNING, ERROR, TREASURY
  logId: text("log_id"),
  directorNotes: text("director_notes"),
  seed: text("seed"), // Deterministic random seed for reproducibility
});

// === LOGS (The "Matrix" output) ===
export const logs = pgTable("logs", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").references(() => jobs.id),
  message: text("message").notNull(),
  level: text("level").notNull().default("info"), // info, warning, error, success
  timestamp: timestamp("timestamp").defaultNow(),
});

// === ARTIFACTS (Collected Data) ===
export const artifacts = pgTable("artifacts", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").references(() => jobs.id),
  url: text("url").notNull(),
  sourceUrl: text("source_url"),
  metadata: jsonb("metadata"), // License, author, etc.
  hash: text("hash"), // For deduping
  createdAt: timestamp("created_at").defaultNow(),
});

// === SCHEMAS ===
export const insertJobSchema = createInsertSchema(jobs).omit({ 
  id: true, 
  createdAt: true, 
  progress: true, 
  total: true,
  status: true,
  simulationState: true,
  logId: true
});

export const insertLogSchema = createInsertSchema(logs).omit({ id: true, timestamp: true });
export const insertArtifactSchema = createInsertSchema(artifacts).omit({ id: true, createdAt: true });

// === TYPES ===
export type Job = typeof jobs.$inferSelect;
export type Log = typeof logs.$inferSelect;
export type Artifact = typeof artifacts.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type InsertLog = z.infer<typeof insertLogSchema>;
