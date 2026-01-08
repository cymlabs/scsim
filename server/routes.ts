
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { ScraperManager } from "./scraper";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const scraper = new ScraperManager(storage);

  // Jobs
  app.post(api.jobs.create.path, async (req, res) => {
    try {
      const input = api.jobs.create.input.parse(req.body);
      const job = await storage.createJob(input);
      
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
      
      let logId = undefined;
      if (state === "ARMED") {
        logId = Math.random().toString(36).substring(2, 14).toUpperCase();
      }
      
      const updatedJob = await storage.updateSimulationState(id, state, logId);
      
      // Auto-generate logs for "RUNNING" state
      if (state === "RUNNING") {
        const hackingLogs = [
          "Establishing persistent uplink...",
          "Bypassing 2FA...",
          "Decrypting 'My Eyes Only' container...",
          "Handshake accepted",
          "Injecting payload...",
          "Dumping database...",
          "Clearing footprints..."
        ];
        
        let delay = 500;
        for (const msg of hackingLogs) {
          setTimeout(async () => {
            await storage.addLog({ jobId: id, message: msg, level: "info" });
          }, delay);
          delay += 1500;
        }
      }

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
