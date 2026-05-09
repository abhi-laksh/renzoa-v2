import { and, eq } from "drizzle-orm";
import type { DrizzleD1 } from "../../db/client";
import { resumes, type ResumeRow } from "../../db/schema";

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
}
