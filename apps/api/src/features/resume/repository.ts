import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { DrizzleD1 } from "../../db/client";
import { resumes, type ResumeDbRow } from "../../db/schema";
import {
  resumeJsonSchema,
  resumeRowSchema,
  type ResumeJson,
  type ResumeRow,
  type ResumeSource,
} from "./schema";

function toResumeRow(row: ResumeDbRow): ResumeRow {
  const parsed = resumeJsonSchema.parse(JSON.parse(row.data));
  return resumeRowSchema.parse({
    id: row.id,
    userId: row.userId,
    uploadId: row.uploadId,
    source: row.source as ResumeSource,
    data: parsed,
    parseStatus: row.parseStatus as ResumeRow["parseStatus"],
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

export class ResumeRepository {
  constructor(private db: DrizzleD1) {}

  async findById(userId: string, id: string): Promise<ResumeRow | null> {
    const rows = await this.db
      .select()
      .from(resumes)
      .where(and(eq(resumes.id, id), eq(resumes.userId, userId)))
      .limit(1);
    return rows[0] ? toResumeRow(rows[0]) : null;
  }

  async findByUploadId(userId: string, uploadId: string): Promise<ResumeRow | null> {
    const rows = await this.db
      .select()
      .from(resumes)
      .where(and(eq(resumes.userId, userId), eq(resumes.uploadId, uploadId)))
      .limit(1);
    return rows[0] ? toResumeRow(rows[0]) : null;
  }

  async upsert(
    userId: string,
    uploadId: string,
    data: ResumeJson,
    source: ResumeSource,
  ): Promise<ResumeRow> {
    const now = Date.now();
    const json = JSON.stringify(data);
    const id = nanoid();

    const [row] = await this.db
      .insert(resumes)
      .values({
        id,
        userId,
        uploadId,
        source,
        parseStatus: data.parseStatus,
        data: json,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [resumes.userId, resumes.uploadId],
        set: {
          source,
          parseStatus: data.parseStatus,
          data: json,
          updatedAt: now,
        },
      })
      .returning();

    if (!row) {
      throw new Error("Resume upsert returned no row");
    }
    return toResumeRow(row);
  }
}
