import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { DrizzleD1 } from "../../db/client";
import { tailoredResumes, type TailoredResumeRow } from "../../db/schema";
import type { ResumeJson } from "../resume/schema";
import type { StrategyKey } from "../resume/strategies";

export interface InsertTailoredInput {
  userId: string;
  sourceResumeId: string;
  jobId: string;
  strategy: StrategyKey;
  data: ResumeJson;
}

export class TailoredResumeRepository {
  constructor(private db: DrizzleD1) {}

  async insert(input: InsertTailoredInput): Promise<TailoredResumeRow> {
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

    if (!row) {
      throw new Error("TailoredResume insert returned no row");
    }
    return row;
  }

  async listBySourceResume(userId: string, sourceResumeId: string): Promise<TailoredResumeRow[]> {
    return this.db
      .select()
      .from(tailoredResumes)
      .where(
        and(
          eq(tailoredResumes.userId, userId),
          eq(tailoredResumes.sourceResumeId, sourceResumeId),
        ),
      );
  }
}
