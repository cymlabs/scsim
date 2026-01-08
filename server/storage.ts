
import { db } from "./db";
import { 
  targets, breaches, transactions, logs,
  type Target, type Breach, type Transaction, type Log,
  type InsertTarget, type InsertBreach, type InsertTransaction, type InsertLog 
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Targets
  createTarget(target: InsertTarget): Promise<Target>;
  getTarget(id: number): Promise<Target | undefined>;
  getTargets(): Promise<Target[]>;
  updateTarget(id: number, updates: Partial<InsertTarget>): Promise<Target>;
  
  // Breaches
  createBreach(breach: InsertBreach): Promise<Breach>;
  getBreach(id: number): Promise<Breach | undefined>;
  updateBreach(id: number, updates: Partial<InsertBreach>): Promise<Breach>;
  
  // Treasury
  getTransactions(): Promise<Transaction[]>;
  createTransaction(tx: InsertTransaction): Promise<Transaction>;
  
  // Logs
  addLog(log: InsertLog): Promise<Log>;
  getTargetLogs(targetId: number): Promise<Log[]>;
}

export class DatabaseStorage implements IStorage {
  async createTarget(target: InsertTarget): Promise<Target> {
    const [newTarget] = await db.insert(targets).values(target).returning();
    return newTarget;
  }

  async getTarget(id: number): Promise<Target | undefined> {
    const [target] = await db.select().from(targets).where(eq(targets.id, id));
    return target;
  }

  async getTargets(): Promise<Target[]> {
    return await db.select().from(targets).orderBy(desc(targets.createdAt));
  }

  async updateTarget(id: number, updates: Partial<InsertTarget>): Promise<Target> {
    const [updated] = await db.update(targets)
      .set(updates)
      .where(eq(targets.id, id))
      .returning();
    return updated;
  }

  async createBreach(breach: InsertBreach): Promise<Breach> {
    const [newBreach] = await db.insert(breaches).values(breach).returning();
    return newBreach;
  }

  async getBreach(id: number): Promise<Breach | undefined> {
    const [breach] = await db.select().from(breaches).where(eq(breaches.id, id));
    return breach;
  }

  async updateBreach(id: number, updates: Partial<InsertBreach>): Promise<Breach> {
    const [updated] = await db.update(breaches)
      .set(updates)
      .where(eq(breaches.id, id))
      .returning();
    return updated;
  }

  async getTransactions(): Promise<Transaction[]> {
    return await db.select().from(transactions).orderBy(desc(transactions.timestamp));
  }

  async createTransaction(tx: InsertTransaction): Promise<Transaction> {
    const [newTx] = await db.insert(transactions).values(tx).returning();
    return newTx;
  }

  async addLog(log: InsertLog): Promise<Log> {
    const [newLog] = await db.insert(logs).values(log).returning();
    return newLog;
  }

  async getTargetLogs(targetId: number): Promise<Log[]> {
    return await db.select()
      .from(logs)
      .where(eq(logs.targetId, targetId))
      .orderBy(desc(logs.timestamp));
  }
}

export const storage = new DatabaseStorage();
