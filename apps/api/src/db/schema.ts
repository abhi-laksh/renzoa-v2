import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { users } from "./auth-schema";

export const healthcheck = sqliteTable("healthcheck", {
  id: text("id").primaryKey(),
});

export const resumes = sqliteTable("resume", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  status: text("status", {
    enum: ["uploading", "parsing", "parsed", "failed"],
  })
    .notNull()
    .default("uploading"),
  sourceType: text("source_type", {
    enum: ["upload", "linkedin", "manual"],
  })
    .notNull()
    .default("upload"),
  originalFileKey: text("original_file_key"),
  originalFileName: text("original_file_name"),
  rawText: text("raw_text"),
  errorMessage: text("error_message"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const resumeSections = sqliteTable("resume_section", {
  id: text("id").primaryKey(),
  resumeId: text("resume_id")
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
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});
