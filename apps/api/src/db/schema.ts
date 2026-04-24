import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";
import { users } from "./auth-schema";

export const healthcheck = sqliteTable("healthcheck", {
  id: text("id").primaryKey(),
});

export const resumes = sqliteTable(
  "resumes",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    status: text("status", {
      enum: ["uploading", "parsing", "parsed", "failed"],
    }).notNull(),
    sourceType: text("source_type", {
      enum: ["upload", "linkedin", "manual"],
    }).notNull(),
    originalFileKey: text("original_file_key"),
    originalFileName: text("original_file_name"),
    rawText: text("raw_text"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [index("resumes_user_id_idx").on(t.userId), index("resumes_status_idx").on(t.status)],
);

export const resumeSections = sqliteTable(
  "resume_sections",
  {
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
  },
  (t) => [index("resume_sections_resume_id_idx").on(t.resumeId)],
);

export const resumesRelations = relations(resumes, ({ many }) => ({
  resumeSections: many(resumeSections),
}));

export const resumeSectionsRelations = relations(resumeSections, ({ one }) => ({
  resume: one(resumes, { fields: [resumeSections.resumeId], references: [resumes.id] }),
}));
