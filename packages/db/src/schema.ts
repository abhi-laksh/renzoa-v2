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

export const uploads = sqliteTable(
  "uploads",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    r2Key: text("r2_key").notNull(),
    filename: text("filename"),
    mimeType: text("mime_type"),
    status: text("status", { enum: ["pending", "processing", "parsed", "failed"] })
      .notNull()
      .default("pending"),
    errorMessage: text("error_message"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => ({
    userIdIdx: index("uploads_user_id_idx").on(t.userId),
  }),
);

export const resumes = sqliteTable(
  "resumes",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    uploadId: text("upload_id").notNull(),
    json: text("json").notNull(),
    parseStatus: text("parse_status", { enum: ["complete", "partial"] }).notNull(),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => ({
    userIdIdx: index("resumes_user_id_idx").on(t.userId),
    uploadIdUnique: uniqueIndex("resumes_upload_id_unique").on(t.uploadId),
  }),
);

export type UserRow = typeof users.$inferSelect;
export type NewUserRow = typeof users.$inferInsert;
export type UploadRow = typeof uploads.$inferSelect;
export type ResumeRow = typeof resumes.$inferSelect;
