import { 
  jobs, 
  inputTracks, 
  outputVariants, 
  voiceConsents,
  type Job, 
  type InsertJob,
  type InputTrack,
  type InsertInputTrack,
  type OutputVariant,
  type InsertOutputVariant,
  type VoiceConsent,
  type InsertVoiceConsent,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Jobs
  getJob(id: string): Promise<Job | undefined>;
  getJobsByUserId(userId: string): Promise<Job[]>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: string, updates: Partial<Job>): Promise<Job | undefined>;
  deleteJob(id: string): Promise<boolean>;

  // Input Tracks
  getInputTracksByJobId(jobId: string): Promise<InputTrack[]>;
  createInputTrack(track: InsertInputTrack): Promise<InputTrack>;
  deleteInputTracksByJobId(jobId: string): Promise<boolean>;

  // Output Variants
  getOutputVariantsByJobId(jobId: string): Promise<OutputVariant[]>;
  createOutputVariant(variant: InsertOutputVariant): Promise<OutputVariant>;
  deleteOutputVariantsByJobId(jobId: string): Promise<boolean>;

  // Voice Consents
  getVoiceConsentsByUserId(userId: string): Promise<VoiceConsent[]>;
  createVoiceConsent(consent: InsertVoiceConsent): Promise<VoiceConsent>;
  updateVoiceConsent(id: string, updates: Partial<VoiceConsent>): Promise<VoiceConsent | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Jobs
  async getJob(id: string): Promise<Job | undefined> {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, id));
    return job || undefined;
  }

  async getJobsByUserId(userId: string): Promise<Job[]> {
    return db.select().from(jobs).where(eq(jobs.userId, userId)).orderBy(desc(jobs.createdAt));
  }

  async createJob(job: InsertJob): Promise<Job> {
    const [newJob] = await db.insert(jobs).values(job).returning();
    return newJob;
  }

  async updateJob(id: string, updates: Partial<Job>): Promise<Job | undefined> {
    const [updated] = await db
      .update(jobs)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(jobs.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteJob(id: string): Promise<boolean> {
    const result = await db.delete(jobs).where(eq(jobs.id, id));
    return true;
  }

  // Input Tracks
  async getInputTracksByJobId(jobId: string): Promise<InputTrack[]> {
    return db.select().from(inputTracks).where(eq(inputTracks.jobId, jobId));
  }

  async createInputTrack(track: InsertInputTrack): Promise<InputTrack> {
    const [newTrack] = await db.insert(inputTracks).values(track).returning();
    return newTrack;
  }

  async deleteInputTracksByJobId(jobId: string): Promise<boolean> {
    await db.delete(inputTracks).where(eq(inputTracks.jobId, jobId));
    return true;
  }

  // Output Variants
  async getOutputVariantsByJobId(jobId: string): Promise<OutputVariant[]> {
    return db.select().from(outputVariants).where(eq(outputVariants.jobId, jobId));
  }

  async createOutputVariant(variant: InsertOutputVariant): Promise<OutputVariant> {
    const [newVariant] = await db.insert(outputVariants).values(variant).returning();
    return newVariant;
  }

  async deleteOutputVariantsByJobId(jobId: string): Promise<boolean> {
    await db.delete(outputVariants).where(eq(outputVariants.jobId, jobId));
    return true;
  }

  // Voice Consents
  async getVoiceConsentsByUserId(userId: string): Promise<VoiceConsent[]> {
    return db.select().from(voiceConsents).where(eq(voiceConsents.userId, userId));
  }

  async createVoiceConsent(consent: InsertVoiceConsent): Promise<VoiceConsent> {
    const [newConsent] = await db.insert(voiceConsents).values(consent).returning();
    return newConsent;
  }

  async updateVoiceConsent(id: string, updates: Partial<VoiceConsent>): Promise<VoiceConsent | undefined> {
    const [updated] = await db
      .update(voiceConsents)
      .set(updates)
      .where(eq(voiceConsents.id, id))
      .returning();
    return updated || undefined;
  }
}

export const storage = new DatabaseStorage();
