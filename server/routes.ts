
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

  return httpServer;
}
