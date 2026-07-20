import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { DrizzleD1 } from "../../db/client";
import { resumes, tailoredResumes, type ResumeRow, type TailoredResumeRow } from "../../db/schema";
import type { ResumeJson } from "./schema";

export interface InsertTailoredInput {
  userId: string;
  sourceResumeId: string;
  jobId: string;
  strategy: string;
  data: ResumeJson;
}

export class ResumeRepository {
  constructor(private db: DrizzleD1) {}

  async list(userId: string): Promise<ResumeRow[]> {
    return this.db
      .select()
      .from(resumes)
      .where(eq(resumes.userId, userId))
      .orderBy(desc(resumes.createdAt));
  }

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

  async updateJson(userId: string, resumeId: string, data: ResumeJson): Promise<ResumeRow | null> {
    const json = JSON.stringify(data);
    const [row] = await this.db
      .update(resumes)
      .set({ json, parseStatus: data.parseStatus, updatedAt: Date.now() })
      .where(and(eq(resumes.id, resumeId), eq(resumes.userId, userId)))
      .returning();
    return row ?? null;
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

  async insertTailored(input: InsertTailoredInput): Promise<TailoredResumeRow> {
    const now = Date.now();
    const json = JSON.stringify(input.data);
    const [row] = await this.db
      .insert(tailoredResumes)
      .values({
        id: nanoid(),
        userId: input.userId,
        sourceResumeId: input.sourceResumeId,
        jobId: input.jobId,
        strategy: input.strategy,
        json,
        parseStatus: input.data.parseStatus,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    if (!row) throw new Error("insertTailored returned no row");
    return row;
  }

  async getTailoredById(userId: string, id: string): Promise<TailoredResumeRow | null> {
    const rows = await this.db
      .select()
      .from(tailoredResumes)
      .where(and(eq(tailoredResumes.id, id), eq(tailoredResumes.userId, userId)))
      .limit(1);
    return rows[0] ?? null;
  }

  async listTailoredByResume(userId: string, sourceResumeId: string): Promise<TailoredResumeRow[]> {
    return this.db
      .select()
      .from(tailoredResumes)
      .where(and(eq(tailoredResumes.userId, userId), eq(tailoredResumes.sourceResumeId, sourceResumeId)))
      .orderBy(desc(tailoredResumes.createdAt));
  }
}
