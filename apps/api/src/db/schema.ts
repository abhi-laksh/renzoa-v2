import { sqliteTable, text, integer, index, uniqueIndex } from "drizzle-orm/sqlite-core";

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

export type UserRow = typeof users.$inferSelect;
export type NewUserRow = typeof users.$inferInsert;

export const resumes = sqliteTable(
  "resumes",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    source: text("source").notNull(),
    content: text("content", { mode: "json" }).notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => ({
    userIdx: index("resumes_user_idx").on(t.userId),
  }),
);

export type ResumeRow = typeof resumes.$inferSelect;

export const jobs = sqliteTable(
  "jobs",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    title: text("title").notNull(),
    company: text("company"),
    description: text("description").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => ({
    userIdx: index("jobs_user_idx").on(t.userId),
  }),
);

export type JobRow = typeof jobs.$inferSelect;

export const qaSets = sqliteTable(
  "qa_sets",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    resumeId: text("resume_id").notNull(),
    jobId: text("job_id").notNull(),
    strategy: text("strategy").notNull(),
    items: text("items", { mode: "json" }).notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => ({
    userIdx: index("qa_sets_user_idx").on(t.userId),
    pairIdx: index("qa_sets_pair_idx").on(t.resumeId, t.jobId),
  }),
);

export type QaSetRow = typeof qaSets.$inferSelect;

export const topicSets = sqliteTable(
  "topic_sets",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    resumeId: text("resume_id").notNull(),
    jobId: text("job_id").notNull(),
    strategy: text("strategy").notNull(),
    topics: text("topics", { mode: "json" }).notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => ({
    userIdx: index("topic_sets_user_idx").on(t.userId),
    pairIdx: index("topic_sets_pair_idx").on(t.resumeId, t.jobId),
  }),
);

export type TopicSetRow = typeof topicSets.$inferSelect;
