
import { db } from "./db";
import { 
  jobs, logs, artifacts,
  type InsertJob, type InsertLog, type Job, type Log, type Artifact 
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Jobs
  createJob(job: InsertJob): Promise<Job>;
  getJob(id: number): Promise<Job | undefined>;
  getJobs(): Promise<Job[]>;
  updateJobStatus(id: number, status: string, progress?: number, total?: number): Promise<void>;
  updateSimulationState(id: number, state: string, logId?: string): Promise<Job>;
  
  // Logs
  addLog(log: InsertLog): Promise<Log>;
  getJobLogs(jobId: number): Promise<Log[]>;
  
  // Artifacts
  addArtifact(url: string, jobId: number, metadata?: any): Promise<Artifact>;
  getArtifacts(): Promise<Artifact[]>;
}

export class DatabaseStorage implements IStorage {
  async createJob(job: InsertJob): Promise<Job> {
    const [newJob] = await db.insert(jobs).values(job).returning();
    return newJob;
  }

  async getJob(id: number): Promise<Job | undefined> {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, id));
    return job;
  }

  async getJobs(): Promise<Job[]> {
    return await db.select().from(jobs).orderBy(desc(jobs.createdAt));
  }

  async updateJobStatus(id: number, status: string, progress: number = 0, total: number = 0): Promise<void> {
    const updateData: any = { status };
    if (progress !== undefined) updateData.progress = progress;
    if (total !== undefined) updateData.total = total;
    
    await db.update(jobs)
      .set(updateData)
      .where(eq(jobs.id, id));
  }

  async updateSimulationState(id: number, state: string, logId?: string): Promise<Job> {
    const updateData: any = { simulationState: state };
    if (logId) updateData.logId = logId;
    
    const [updated] = await db.update(jobs)
      .set(updateData)
      .where(eq(jobs.id, id))
      .returning();
    return updated;
  }

  async addLog(log: InsertLog): Promise<Log> {
    const [newLog] = await db.insert(logs).values(log).returning();
    return newLog;
  }

  async getJobLogs(jobId: number): Promise<Log[]> {
    return await db.select()
      .from(logs)
      .where(eq(logs.jobId, jobId))
      .orderBy(desc(logs.timestamp));
  }

  async addArtifact(url: string, jobId: number, metadata?: any): Promise<Artifact> {
    const [artifact] = await db.insert(artifacts).values({
      jobId,
      url,
      metadata,
    }).returning();
    return artifact;
  }

  async getArtifacts(): Promise<Artifact[]> {
    return await db.select().from(artifacts).orderBy(desc(artifacts.createdAt));
  }
}

export const storage = new DatabaseStorage();
