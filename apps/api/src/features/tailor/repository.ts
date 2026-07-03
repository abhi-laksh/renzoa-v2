import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { DrizzleD1 } from "../../db/client";
import { tailoredResumes, type TailoredResumeRow } from "../../db/schema";
import type { ResumeJson } from "../resume/schema";

export interface CreateTailoredResumeInput {
  userId: string;
  sourceResumeId: string;
  jobId: string;
  strategy: string;
  json: ResumeJson;
}

export class TailoredResumeRepository {
  constructor(private db: DrizzleD1) {}

  async insert(input: CreateTailoredResumeInput): Promise<TailoredResumeRow> {
    const now = Date.now();
    const [row] = await this.db
      .insert(tailoredResumes)
      .values({
        id: nanoid(),
        userId: input.userId,
        sourceResumeId: input.sourceResumeId,
        jobId: input.jobId,
        strategy: input.strategy,
        json: JSON.stringify(input.json),
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    if (!row) throw new Error("TailoredResume insert returned no row");
    return row;
  }

  async findByJobId(
    userId: string,
    jobId: string,
  ): Promise<Array<{ id: string; createdAt: number }>> {
    const rows = await this.db
      .select({ id: tailoredResumes.id, createdAt: tailoredResumes.createdAt })
      .from(tailoredResumes)
      .where(and(eq(tailoredResumes.userId, userId), eq(tailoredResumes.jobId, jobId)))
      .orderBy(desc(tailoredResumes.createdAt));
    return rows;
  }

  async getById(userId: string, id: string): Promise<TailoredResumeRow | null> {
    const rows = await this.db
      .select()
      .from(tailoredResumes)
      .where(and(eq(tailoredResumes.id, id), eq(tailoredResumes.userId, userId)))
      .limit(1);
    return rows[0] ?? null;
  }

  async listByUser(userId: string): Promise<TailoredResumeRow[]> {
    return this.db
      .select()
      .from(tailoredResumes)
      .where(eq(tailoredResumes.userId, userId))
      .orderBy(desc(tailoredResumes.createdAt));
  }
}
