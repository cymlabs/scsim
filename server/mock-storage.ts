import type { IStorage } from "./storage";
import type { InsertJob, InsertLog, Job, Log, Artifact } from "@shared/schema";

/**
 * In-memory storage implementation for development without PostgreSQL.
 * Maintains the same interface as DatabaseStorage for easy swapping.
 */
export class MockStorage implements IStorage {
  private jobs: Map<number, Job> = new Map();
  private logs: Map<number, Log[]> = new Map();
  private artifacts: Map<number, Artifact> = new Map();
  private jobCounter = 0;
  private logCounter = 0;
  private artifactCounter = 0;

  async createJob(job: InsertJob): Promise<Job> {
    const id = ++this.jobCounter;
    const newJob: Job = {
      id,
      source: job.source,
      query: job.query,
      status: "pending",
      progress: 0,
      total: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      targetUsername: job.targetUsername ?? null,
      platform: job.platform ?? null,
      targetName: job.targetName ?? null,
      targetPhotoUrl: job.targetPhotoUrl ?? null,
      simulationState: "LOCATING",
      logId: null,
      directorNotes: job.directorNotes || null,
      seed: job.seed || null,
    };
    this.jobs.set(id, newJob);
    this.logs.set(id, []);
    return newJob;
  }

  async getJob(id: number): Promise<Job | undefined> {
    return this.jobs.get(id);
  }

  async getJobs(): Promise<Job[]> {
    return Array.from(this.jobs.values()).sort(
      (a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)
    );
  }

  async updateJobStatus(
    id: number,
    status: string,
    progress?: number,
    total?: number
  ): Promise<void> {
    const job = this.jobs.get(id);
    if (job) {
      job.status = status;
      if (progress !== undefined) job.progress = progress;
      if (total !== undefined) job.total = total;
      job.updatedAt = new Date();
      this.jobs.set(id, job);
    }
  }

  async updateSimulationState(
    id: number,
    state: string,
    logId?: string
  ): Promise<Job> {
    const job = this.jobs.get(id);
    if (!job) {
      throw new Error(`Job ${id} not found`);
    }
    job.simulationState = state as any;
    if (logId) job.logId = logId;
    job.updatedAt = new Date();
    this.jobs.set(id, job);
    return job;
  }

  async addLog(log: InsertLog): Promise<Log> {
    const id = ++this.logCounter;
    const newLog: Log = {
      id,
      jobId: log.jobId ?? null,
      message: log.message,
      level: log.level || "info",
      timestamp: new Date(),
    };
    const jobLogs = this.logs.get(log.jobId ?? 0) || [];
    jobLogs.push(newLog);
    this.logs.set(log.jobId ?? 0, jobLogs);
    return newLog;
  }

  async getJobLogs(jobId: number): Promise<Log[]> {
    const logs = this.logs.get(jobId) || [];
    return logs.sort((a, b) => (b.timestamp?.getTime() ?? 0) - (a.timestamp?.getTime() ?? 0));
  }

  async addArtifact(
    url: string,
    jobId: number,
    metadata?: any
  ): Promise<Artifact> {
    const id = ++this.artifactCounter;
    const artifact: Artifact = {
      id,
      jobId,
      url,
      sourceUrl: null,
      metadata: metadata || null,
      hash: null,
      createdAt: new Date(),
    };
    this.artifacts.set(id, artifact);
    return artifact;
  }

  async getArtifacts(): Promise<Artifact[]> {
    return Array.from(this.artifacts.values()).sort(
      (a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)
    );
  }
}

export const mockStorage = new MockStorage();
