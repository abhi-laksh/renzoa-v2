import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey(),
    googleSub: text("google_sub").notNull(),
    email: text("email").notNull(),
    name: text("name"),
    picture: text("picture"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => ({
    googleSubUnique: uniqueIndex("users_google_sub_unique").on(t.googleSub),
    emailIdx: index("users_email_idx").on(t.email),
  }),
);

// Uploads — owned by the upload feature (apps/api). pdf-parser consumes
// `status` and writes `status` / `errorMessage` only.
export const uploads = sqliteTable(
  "uploads",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    fileKey: text("file_key").notNull(),
    fileName: text("file_name").notNull(),
    fileSizeBytes: integer("file_size_bytes").notNull(),
    status: text("status").notNull(),
    errorMessage: text("error_message"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => ({
    userIdx: index("uploads_user_id_idx").on(t.userId),
    statusCheck: check(
      "uploads_status_check",
      sql`${t.status} IN ('queued','processing','parsed','failed','failed_to_enqueue')`,
    ),
  }),
);

export const resumes = sqliteTable(
  "resumes",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    uploadId: text("upload_id"),
    json: text("json"),
    parseStatus: text("parse_status", { enum: ["complete", "partial"] }),
    title: text("title"),
    content: text("content", { mode: "json" }),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => ({
    userIdIdx: index("resumes_user_id_idx").on(t.userId),
    uploadIdUnique: uniqueIndex("resumes_upload_id_unique").on(t.uploadId),
  }),
);

export const jobs = sqliteTable(
  "jobs",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    company: text("company"),
    description: text("description").notNull(),
    sourceUrl: text("source_url"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => ({
    userCreatedIdx: index("jobs_user_created_idx").on(t.userId, t.createdAt),
  }),
);

export const coverLetters = sqliteTable(
  "cover_letters",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    resumeId: text("resume_id")
      .notNull()
      .references(() => resumes.id, { onDelete: "cascade" }),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    tone: text("tone").notNull(),
    strategy: text("strategy").notNull(),
    body: text("body").notNull(),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => ({
    userIdx: index("cover_letters_user_idx").on(t.userId),
    resumeIdx: index("cover_letters_resume_idx").on(t.resumeId),
    jobIdx: index("cover_letters_job_idx").on(t.jobId),
  }),
);

export const qaSets = sqliteTable(
  "qa_sets",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    resumeId: text("resume_id")
      .notNull()
      .references(() => resumes.id, { onDelete: "cascade" }),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    strategy: text("strategy").notNull(),
    items: text("items", { mode: "json" }).notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => ({
    userIdx: index("qa_sets_user_idx").on(t.userId),
    pairIdx: index("qa_sets_pair_idx").on(t.resumeId, t.jobId),
  }),
);

export const topicSets = sqliteTable(
  "topic_sets",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    resumeId: text("resume_id")
      .notNull()
      .references(() => resumes.id, { onDelete: "cascade" }),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    strategy: text("strategy").notNull(),
    topics: text("topics", { mode: "json" }).notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => ({
    userIdx: index("topic_sets_user_idx").on(t.userId),
    pairIdx: index("topic_sets_pair_idx").on(t.resumeId, t.jobId),
  }),
);

export const tailoredResumes = sqliteTable(
  "tailored_resumes",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sourceResumeId: text("source_resume_id")
      .notNull()
      .references(() => resumes.id, { onDelete: "cascade" }),
    jobId: text("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    strategy: text("strategy").notNull(),
    json: text("json").notNull(),
    parseStatus: text("parse_status", { enum: ["complete", "partial"] }).notNull(),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => ({
    userIdx: index("tailored_resumes_user_idx").on(t.userId),
    sourceIdx: index("tailored_resumes_source_idx").on(t.sourceResumeId),
    jobIdx: index("tailored_resumes_job_idx").on(t.jobId),
  }),
);

export type UserRow = typeof users.$inferSelect;
export type NewUserRow = typeof users.$inferInsert;
export type UploadRow = typeof uploads.$inferSelect;
export type NewUploadRow = typeof uploads.$inferInsert;
export type ResumeRow = typeof resumes.$inferSelect;
export type NewResumeRow = typeof resumes.$inferInsert;
export type JobRow = typeof jobs.$inferSelect;
export type NewJobRow = typeof jobs.$inferInsert;
export type CoverLetterRow = typeof coverLetters.$inferSelect;
export type NewCoverLetterRow = typeof coverLetters.$inferInsert;
export type QaSetRow = typeof qaSets.$inferSelect;
export type TopicSetRow = typeof topicSets.$inferSelect;
export type TailoredResumeRow = typeof tailoredResumes.$inferSelect;
export type NewTailoredResumeRow = typeof tailoredResumes.$inferInsert;
