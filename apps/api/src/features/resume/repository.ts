import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { DrizzleD1 } from "../../db/client";
import { resumes, type ResumeRow } from "../../db/schema";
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
      .orderBy(desc(resumes.updatedAt));
  }

  async updateJson(
    userId: string,
    resumeId: string,
    data: ResumeJson,
  ): Promise<ResumeRow | null> {
    const [row] = await this.db
      .update(resumes)
      .set({
        json: JSON.stringify(data),
        parseStatus: data.parseStatus,
        updatedAt: Date.now(),
      })
      .where(and(eq(resumes.id, resumeId), eq(resumes.userId, userId)))
      .returning();
    return row ?? null;
  }

  async delete(userId: string, resumeId: string): Promise<boolean> {
    const result = await this.db
      .delete(resumes)
      .where(and(eq(resumes.id, resumeId), eq(resumes.userId, userId)))
      .returning({ id: resumes.id });
    return result.length > 0;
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
}
