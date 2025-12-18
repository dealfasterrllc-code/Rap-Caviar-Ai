import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { insertJobSchema, VARIANT_PRESETS } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    },
  }),
  limits: {
    fileSize: 100 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["audio/mpeg", "audio/wav", "audio/mp3", "audio/ogg", "audio/flac", "audio/x-wav", "audio/wave"];
    if (allowedTypes.includes(file.mimetype) || file.mimetype.startsWith("audio/")) {
      cb(null, true);
    } else {
      cb(new Error("Only audio files are allowed"));
    }
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
// //   await setupAuth(app);
  registerAuthRoutes(app);

  app.post("/api/upload", upload.any(), async (req: any, res: Response) => {
    try {
      const userId = "dev-user-12345";
      const files = req.files as Express.Multer.File[];
      const { title, prompt, voiceConsent } = req.body;

      // Generate jobId
      const jobId = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const jobDir = path.join(uploadDir, 'jobs', jobId);
      const inputDir = path.join(jobDir, 'input');
      fs.mkdirSync(inputDir, { recursive: true });

      // Move files to input dir
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const roleKey = `role_${i}`;
        const role = req.body[roleKey] || "vocal";
        const newPath = path.join(inputDir, `${role}.${path.extname(file.originalname)}`);
        fs.renameSync(file.path, newPath);
      }

      // Create job.json
      const jobJson = {
        jobId,
        title: title || "Untitled Track",
        userId,
        created_at: Math.floor(Date.now() / 1000),
        status: "queued"
      };
      fs.writeFileSync(path.join(jobDir, 'job.json'), JSON.stringify(jobJson));

      // Spawn worker
      const { spawn } = require('child_process');
      const workerCmd = ['python3', path.join(__dirname, 'god_producer_worker.py'), '--job', jobId];
      const p = spawn(workerCmd[0], workerCmd.slice(1), { env: process.env, cwd: process.cwd(), detached: true });
      const outLog = fs.createWriteStream(path.join(jobDir, 'worker_stdout.log'));
      const errLog = fs.createWriteStream(path.join(jobDir, 'worker_stderr.log'));
      p.stdout.pipe(outLog);
      p.stderr.pipe(errLog);
      p.unref();

      res.status(202).json({ jobId });
    } catch (error) {
      console.error("Error uploading:", error);
      res.status(500).json({ message: "Failed to upload" });
    }
  });

  app.get("/api/job/:id/status", async (req: any, res: Response) => {
    try {
      const jobId = req.params.id;
      const jobDir = path.join(uploadDir, 'jobs', jobId);
      const jobJsonPath = path.join(jobDir, 'job.json');
      if (!fs.existsSync(jobJsonPath)) {
        return res.status(404).json({ message: "Job not found" });
      }
      const jobData = JSON.parse(fs.readFileSync(jobJsonPath, 'utf8'));
      res.json(jobData);
    } catch (error) {
      console.error("Error fetching job status:", error);
      res.status(500).json({ message: "Failed to fetch job status" });
    }
  });

  app.get("/api/jobs", async (req: any, res: Response) => {
    try {
      const userId = "dev-user-12345";
      const jobs = await storage.getJobsByUserId(userId);
      res.json(jobs);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      res.status(500).json({ message: "Failed to fetch jobs" });
    }
  });

  app.get("/api/jobs/:id", async (req: any, res: Response) => {
    try {
      const userId = "dev-user-12345";
      const job = await storage.getJob(req.params.id);
      
      res.json(job);
    } catch (error) {
      console.error("Error fetching job:", error);
      res.status(500).json({ message: "Failed to fetch job" });
    }
  });

  app.post("/api/jobs", upload.any(), async (req: any, res: Response) => {
    try {
      // For development, use dummy user
      const userId = "dev-user-12345";

      const { mode, title, prompt, voiceConsent } = req.body;
      const files = req.files as Express.Multer.File[];

      const job = await storage.createJob({
        userId,
        mode: mode || "freestyle_upload",
        title: title || "Untitled Track",
        prompt: prompt || null,
        status: "pending",
        progress: 0,
        currentStep: "Initializing",
      });

      if (files && files.length > 0) {
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const roleKey = `role_${i}`;
          const role = req.body[roleKey] || "vocal";
          
          await storage.createInputTrack({
            jobId: job.id,
            fileName: file.originalname,
            filePath: file.path,
            fileSize: file.size,
            role,
          });
        }
      }

      if (voiceConsent === "true") {
        await storage.createVoiceConsent({
          userId,
          consentGiven: true,
          consentTimestamp: new Date(),
          consentText: "User consented to voice analysis for AI adlibs and harmonies.",
        });
      }

      simulateJobProcessing(job.id);

      // Instead of simulate, spawn worker
      const { spawn } = require('child_process');
      const workerCmd = ['python3', path.join(__dirname, 'god_producer_worker.py'), '--job', job.id];
      const p = spawn(workerCmd[0], workerCmd.slice(1), { env: process.env, cwd: process.cwd(), detached: true });
      const jobDir = path.join(uploadDir, 'jobs', job.id);
      const outLog = fs.createWriteStream(path.join(jobDir, 'worker_stdout.log'));
      const errLog = fs.createWriteStream(path.join(jobDir, 'worker_stderr.log'));
      p.stdout.pipe(outLog);
      p.stderr.pipe(errLog);
      p.unref();

      res.status(201).json(job);
    } catch (error) {
      console.error("Error creating job:", error);
      res.status(500).json({ message: "Failed to create job" });
    }
  });

  app.get("/api/jobs/:id/variants", async (req: any, res: Response) => {
    try {
      const userId = "dev-user-12345";
      const job = await storage.getJob(req.params.id);

      const variants = await storage.getOutputVariantsByJobId(req.params.id);
      res.json(variants);
    } catch (error) {
      console.error("Error fetching variants:", error);
      res.status(500).json({ message: "Failed to fetch variants" });
    }
  });

  app.delete("/api/jobs/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user?.claims?.sub;
      const job = await storage.getJob(req.params.id);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      if (job.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      await storage.deleteInputTracksByJobId(req.params.id);
      await storage.deleteOutputVariantsByJobId(req.params.id);
      await storage.deleteJob(req.params.id);

      res.json({ message: "Job deleted successfully" });
    } catch (error) {
      console.error("Error deleting job:", error);
      res.status(500).json({ message: "Failed to delete job" });
    }
  });

  return httpServer;
}

async function simulateJobProcessing(jobId: string) {
  const steps = [
    { status: "uploading", step: "Uploading files", progress: 10, duration: 1000 },
    { status: "analyzing", step: "Analyzing audio", progress: 25, duration: 2000 },
    { status: "separating", step: "Separating stems", progress: 45, duration: 3000 },
    { status: "processing", step: "Processing vocals", progress: 65, duration: 2500 },
    { status: "mastering", step: "Mastering variants", progress: 85, duration: 2000 },
    { status: "exporting", step: "Exporting files", progress: 95, duration: 1500 },
  ];

  let logs = "[" + new Date().toISOString() + "] Job started\n";

  for (const step of steps) {
    await new Promise(resolve => setTimeout(resolve, step.duration));
    logs += `[${new Date().toISOString()}] ${step.step}...\n`;
    
    await storage.updateJob(jobId, {
      status: step.status as any,
      currentStep: step.step,
      progress: step.progress,
      logs,
    });
  }

  logs += `[${new Date().toISOString()}] Creating output variants...\n`;

  for (const [variantType, preset] of Object.entries(VARIANT_PRESETS)) {
    await storage.createOutputVariant({
      jobId,
      variantType: variantType as any,
      lufsValue: preset.targetLufs,
      truePeak: -1,
    });
    logs += `[${new Date().toISOString()}] Created ${preset.name} variant (${preset.targetLufs} LUFS)\n`;
  }

  logs += `[${new Date().toISOString()}] Job completed successfully\n`;

  await storage.updateJob(jobId, {
    status: "completed",
    currentStep: "Complete",
    progress: 100,
    completedAt: new Date(),
    logs,
  });
}
