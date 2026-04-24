import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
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
    status: text("status").notNull(),
    sourceType: text("source_type").notNull(),
    originalFileKey: text("original_file_key"),
    originalFileName: text("original_file_name"),
    rawText: text("raw_text"),
    errorMessage: text("error_message"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => ({
    userIdx: index("resumes_user_id_idx").on(t.userId),
  }),
);

export const resumeSections = sqliteTable(
  "resume_sections",
  {
    id: text("id").primaryKey(),
    resumeId: text("resume_id")
      .notNull()
      .references(() => resumes.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    order: integer("order").notNull(),
    data: text("data").notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => ({
    resumeIdx: index("resume_sections_resume_id_idx").on(t.resumeId),
  }),
);
