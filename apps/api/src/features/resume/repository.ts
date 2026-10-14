import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { DrizzleD1 } from "../../db/client";
import { resumes, tailoredResumes, type ResumeRow, type TailoredResumeRow } from "../../db/schema";
import type { ResumeJson } from "./schema";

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

  async listByUser(userId: string): Promise<ResumeRow[]> {
    return this.db
      .select()
      .from(resumes)
      .where(eq(resumes.userId, userId))
      .orderBy(desc(resumes.createdAt));
  }

  async update(userId: string, resumeId: string, data: Partial<ResumeJson>): Promise<ResumeRow | null> {
    const now = Date.now();
    const existing = await this.getById(userId, resumeId);
    if (!existing) return null;

    const currentJson: ResumeJson = existing.json
      ? (JSON.parse(existing.json) as ResumeJson)
      : (existing.content as unknown as ResumeJson);
    const merged = { ...currentJson, ...data };
    const json = JSON.stringify(merged);

    const [row] = await this.db
      .update(resumes)
      .set({ json, updatedAt: now })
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

  async insertTailored(input: {
    userId: string;
    sourceResumeId: string;
    jobId: string;
    strategy: string;
    data: ResumeJson;
  }): Promise<TailoredResumeRow> {
    const now = Date.now();
    const [row] = await this.db
      .insert(tailoredResumes)
      .values({
        id: nanoid(),
        userId: input.userId,
        sourceResumeId: input.sourceResumeId,
        jobId: input.jobId,
        strategy: input.strategy,
        json: JSON.stringify(input.data),
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    if (!row) throw new Error("tailored_resumes insert returned no row");
    return row;
  }

  async listTailored(userId: string, sourceResumeId: string): Promise<TailoredResumeRow[]> {
    return this.db
      .select()
      .from(tailoredResumes)
      .where(
        and(
          eq(tailoredResumes.userId, userId),
          eq(tailoredResumes.sourceResumeId, sourceResumeId),
        ),
      )
      .orderBy(desc(tailoredResumes.createdAt));
  }
}
