import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { DrizzleD1 } from "../../db/client";
import { tailoredResumes, type TailoredResumeRow, type NewTailoredResumeRow } from "../../db/schema";
import type { ResumeJson } from "./schema";
import type { TailorStrategyKey } from "./tailor-schema";

export interface InsertTailoredResumeInput {
  userId: string;
  sourceResumeId: string;
  jobId: string;
  strategy: TailorStrategyKey;
  resume: ResumeJson;
}

export class TailoredResumeRepository {
  constructor(private db: DrizzleD1) {}

  async insert(input: InsertTailoredResumeInput): Promise<TailoredResumeRow> {
    const now = Date.now();
    const row: NewTailoredResumeRow = {
      id: nanoid(),
      userId: input.userId,
      sourceResumeId: input.sourceResumeId,
      jobId: input.jobId,
      strategy: input.strategy,
      json: JSON.stringify(input.resume),
      parseStatus: input.resume.parseStatus,
      createdAt: now,
      updatedAt: now,
    };
    const [inserted] = await this.db.insert(tailoredResumes).values(row).returning();
    return inserted;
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
