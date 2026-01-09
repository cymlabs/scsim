
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { ScraperManager } from "./scraper";
import { streamJobLogs, createSeededRandom } from "./log-factory";
import { generateLogId } from "@shared/state-machine";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const scraper = new ScraperManager(storage);

  // Jobs
  app.post(api.jobs.create.path, async (req, res) => {
    try {
      const input = api.jobs.create.input.parse(req.body);
      const seed = Math.random().toString(36).substring(2, 10);
      
      const createdJob = await storage.createJob({
        ...input,
        seed,
      });
      const logId = generateLogId(seed);
      const job = await storage.updateSimulationState(createdJob.id, "LOCATING", logId);
      
      // Start processing in background
      scraper.processJob(job).catch(console.error);

      res.status(201).json(job);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.jobs.list.path, async (req, res) => {
    const jobs = await storage.getJobs();
    res.json(jobs);
  });

  app.get(api.jobs.get.path, async (req, res) => {
    const job = await storage.getJob(Number(req.params.id));
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json(job);
  });

  // SSE Streaming endpoint
  app.get(api.jobs.stream.path, async (req, res) => {
    const jobId = Number(req.params.id);
    const job = await storage.getJob(jobId);
    
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Set up SSE headers
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    // Start streaming logs based on job state
    const logGenerator = streamJobLogs(
      jobId,
      job.simulationState as any,
      job.seed || "default",
      async (log) => {
        // Save to DB
        await storage.addLog({
          jobId,
          message: log.message,
          level: log.level,
        });

        // Send via SSE
        res.write(`event: log\ndata: ${JSON.stringify({
          id: Math.random(),
          jobId,
          message: log.message,
          level: log.level,
          timestamp: new Date(),
        })}\n\n`);
      },
      1 // Speed multiplier
    );

    // Stream all logs
    (async () => {
      try {
        await logGenerator;
        res.end();
      } catch (err) {
        console.error("Stream error:", err);
        res.end();
      }
    })();

    // Client disconnection
    req.on("close", () => {
      res.end();
    });
  });

  // Logs
  app.get(api.logs.list.path, async (req, res) => {
    const logs = await storage.getJobLogs(Number(req.params.id));
    res.json(logs);
  });

  // Artifacts
  app.get(api.artifacts.list.path, async (req, res) => {
    const artifacts = await storage.getArtifacts();
    res.json(artifacts);
  });

  app.patch(api.jobs.updateState.path, async (req, res) => {
    try {
      const { state } = api.jobs.updateState.input.parse(req.body);
      const id = Number(req.params.id);
      
      const job = await storage.getJob(id);
      if (!job) return res.status(404).json({ message: "Job not found" });

      const logId =
        state === "ARMED"
          ? generateLogId(job.seed || "default")
          : job.logId ?? undefined;
      const updatedJob = await storage.updateSimulationState(id, state, logId);

      res.json(updatedJob);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  return httpServer;
}
