import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { DrizzleD1 } from "../../db/client";
import { resumes, tailoredResumes, type ResumeRow, type TailoredResumeRow } from "../../db/schema";
import { resumeJsonSchema, type ResumeJson, type TailorStrategyKey } from "./schema";

export function tryParseResumeData(row: ResumeRow): ResumeJson | null {
  if (!row.json) return null;
  try {
    return resumeJsonSchema.parse(JSON.parse(row.json));
  } catch {
    return null;
  }
}

export class ResumeRepository {
  constructor(private db: DrizzleD1) {}

  async getById(userId: string, resumeId: string): Promise<ResumeRow | null> {
    const rows = await this.db
      .select()
      .from(resumes)
      .where(and(eq(resumes.id, resumeId), eq(resumes.userId, userId)))
      .limit(1);
    return rows[0] ?? null;
  }

  async findByUploadId(userId: string, uploadId: string): Promise<ResumeRow | null> {
    const rows = await this.db
      .select()
      .from(resumes)
      .where(and(eq(resumes.userId, userId), eq(resumes.uploadId, uploadId)))
      .limit(1);
    return rows[0] ?? null;
  }

  async upsert(
    userId: string,
    uploadId: string,
    data: ResumeJson,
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
        parseStatus: data.parseStatus,
        json,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: resumes.uploadId,
        set: {
          parseStatus: data.parseStatus,
          json,
          updatedAt: now,
        },
      })
      .returning();

    if (!row) {
      throw new Error("Resume upsert returned no row");
    }
    return row;
  }

  async insertTailored(input: {
    userId: string;
    sourceResumeId: string;
    jobId: string;
    strategy: TailorStrategyKey;
    resume: ResumeJson;
  }): Promise<TailoredResumeRow> {
    const [row] = await this.db
      .insert(tailoredResumes)
      .values({
        id: nanoid(),
        userId: input.userId,
        sourceResumeId: input.sourceResumeId,
        jobId: input.jobId,
        strategy: input.strategy,
        json: JSON.stringify(input.resume),
        createdAt: Date.now(),
      })
      .returning();

    if (!row) {
      throw new Error("Tailored resume insert returned no row");
    }
    return row;
  }
}
