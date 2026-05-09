import { and, eq } from "drizzle-orm";
import type { DrizzleD1 } from "../../db/client";
import { jobs, type JobRow } from "../../db/schema";

export class JobsRepository {
  constructor(private db: DrizzleD1) {}

  async getById(userId: string, id: string): Promise<JobRow | null> {
    const rows = await this.db
      .select()
      .from(jobs)
      .where(and(eq(jobs.id, id), eq(jobs.userId, userId)))
      .limit(1);
    return rows[0] ?? null;
  }

  getJobById(userId: string, jobId: string): Promise<JobRow | null> {
    return this.getById(userId, jobId);
  }
}
