import { eq } from "drizzle-orm";
import type { DrizzleD1 } from "../client";
import { resumes } from "../schema";
import type { ResumeJsonWithStatus } from "../../schema/resume";

interface UpsertResumeInput {
  userId: string;
  uploadId: string;
  resume: ResumeJsonWithStatus;
}

export class ResumeRepository {
  constructor(private db: DrizzleD1) {}

  async upsert({ userId, uploadId, resume }: UpsertResumeInput): Promise<void> {
    const now = Date.now();
    const json = JSON.stringify(resume);
    await this.db
      .insert(resumes)
      .values({
        id: crypto.randomUUID(),
        userId,
        uploadId,
        json,
        parseStatus: resume.parseStatus,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: resumes.uploadId,
        set: { json, parseStatus: resume.parseStatus, updatedAt: now },
      });
  }
}
