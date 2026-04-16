import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { users } from "./auth-schema";

export const healthcheck = sqliteTable("healthcheck", {
  id: text("id").primaryKey(),
});

export const resumes = sqliteTable("resume", {
  id: text("id").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  status: text("status", {
    enum: ["uploading", "parsing", "parsed", "failed"],
  }).notNull(),
  sourceType: text("sourceType", {
    enum: ["upload", "linkedin", "manual"],
  }).notNull(),
  originalFileKey: text("originalFileKey"),
  originalFileName: text("originalFileName"),
  rawText: text("rawText"),
  errorMessage: text("errorMessage"),
  createdAt: integer("createdAt", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp_ms" }).notNull(),
});

export const resumeSections = sqliteTable("resume_section", {
  id: text("id").primaryKey(),
  resumeId: text("resumeId")
    .notNull()
    .references(() => resumes.id, { onDelete: "cascade" }),
  type: text("type", {
    enum: [
      "personal_info",
      "summary",
      "experience",
      "education",
      "skills",
      "projects",
      "certifications",
      "languages",
      "awards",
    ],
  }).notNull(),
  order: integer("order").notNull(),
  data: text("data").notNull(),
  createdAt: integer("createdAt", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp_ms" }).notNull(),
});
