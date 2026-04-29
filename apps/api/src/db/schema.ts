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
    uploadId: text("upload_id").notNull(),
    source: text("source").notNull(),
    parseStatus: text("parse_status").notNull().default("complete"),
    data: text("data").notNull(),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => ({
    userUploadUnique: uniqueIndex("resumes_user_upload_unique").on(t.userId, t.uploadId),
    userIdx: index("resumes_user_idx").on(t.userId),
  }),
);

export type ResumeDbRow = typeof resumes.$inferSelect;
export type NewResumeDbRow = typeof resumes.$inferInsert;
