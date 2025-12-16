import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Re-export auth models
export * from "./models/auth";

// Enums
export const jobStatusEnum = pgEnum("job_status", [
  "pending",
  "uploading",
  "analyzing",
  "separating",
  "processing",
  "mastering",
  "exporting",
  "completed",
  "failed"
]);

export const jobModeEnum = pgEnum("job_mode", [
  "text_prompt",
  "freestyle_upload",
  "live_recording"
]);

export const variantTypeEnum = pgEnum("variant_type", [
  "authentic",
  "hybrid",
  "polished",
  "raw",
  "club"
]);

// Jobs table - represents a processing job
export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  title: varchar("title", { length: 255 }),
  mode: jobModeEnum("mode").notNull().default("freestyle_upload"),
  status: jobStatusEnum("status").notNull().default("pending"),
  prompt: text("prompt"),
  progress: integer("progress").default(0),
  currentStep: varchar("current_step", { length: 100 }),
  logs: text("logs"),
  errorMessage: text("error_message"),
  diagnostics: jsonb("diagnostics"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Input tracks - files uploaded for processing
export const inputTracks = pgTable("input_tracks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull().references(() => jobs.id, { onDelete: "cascade" }),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  filePath: varchar("file_path", { length: 500 }).notNull(),
  fileSize: integer("file_size"),
  duration: integer("duration"),
  role: varchar("role", { length: 50 }).notNull().default("vocal"),
  waveformData: jsonb("waveform_data"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Output variants - the 5 mastered versions
export const outputVariants = pgTable("output_variants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull().references(() => jobs.id, { onDelete: "cascade" }),
  variantType: variantTypeEnum("variant_type").notNull(),
  filePath: varchar("file_path", { length: 500 }),
  mp3Path: varchar("mp3_path", { length: 500 }),
  waveformPath: varchar("waveform_path", { length: 500 }),
  lufsValue: integer("lufs_value"),
  truePeak: integer("true_peak"),
  duration: integer("duration"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Voice cloning consents
export const voiceConsents = pgTable("voice_consents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  voiceRefPath: varchar("voice_ref_path", { length: 500 }),
  consentGiven: boolean("consent_given").notNull().default(false),
  consentTimestamp: timestamp("consent_timestamp"),
  consentText: text("consent_text"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const jobsRelations = relations(jobs, ({ many }) => ({
  inputTracks: many(inputTracks),
  outputVariants: many(outputVariants),
}));

export const inputTracksRelations = relations(inputTracks, ({ one }) => ({
  job: one(jobs, {
    fields: [inputTracks.jobId],
    references: [jobs.id],
  }),
}));

export const outputVariantsRelations = relations(outputVariants, ({ one }) => ({
  job: one(jobs, {
    fields: [outputVariants.jobId],
    references: [jobs.id],
  }),
}));

// Insert schemas
export const insertJobSchema = createInsertSchema(jobs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  completedAt: true,
});

export const insertInputTrackSchema = createInsertSchema(inputTracks).omit({
  id: true,
  createdAt: true,
});

export const insertOutputVariantSchema = createInsertSchema(outputVariants).omit({
  id: true,
  createdAt: true,
});

export const insertVoiceConsentSchema = createInsertSchema(voiceConsents).omit({
  id: true,
  createdAt: true,
});

// Types
export type Job = typeof jobs.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type InputTrack = typeof inputTracks.$inferSelect;
export type InsertInputTrack = z.infer<typeof insertInputTrackSchema>;
export type OutputVariant = typeof outputVariants.$inferSelect;
export type InsertOutputVariant = z.infer<typeof insertOutputVariantSchema>;
export type VoiceConsent = typeof voiceConsents.$inferSelect;
export type InsertVoiceConsent = z.infer<typeof insertVoiceConsentSchema>;

// Variant presets configuration
export const VARIANT_PRESETS = {
  authentic: {
    name: "Authentic",
    description: "Raw, unprocessed feel with minimal compression",
    targetLufs: -14,
    color: "emerald",
  },
  hybrid: {
    name: "Hybrid",
    description: "Balanced mix of raw and polished elements",
    targetLufs: -12,
    color: "blue",
  },
  polished: {
    name: "Polished",
    description: "Radio-ready, professional mastering",
    targetLufs: -9,
    color: "purple",
  },
  raw: {
    name: "Raw",
    description: "Minimal processing, maximum authenticity",
    targetLufs: -16,
    color: "orange",
  },
  club: {
    name: "Club",
    description: "Heavy compression, loud and punchy",
    targetLufs: -7,
    color: "pink",
  },
} as const;
