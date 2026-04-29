import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { DrizzleD1 } from "../../db/client";
import { qaSets, type QaSetRow } from "../../db/schema";
import type { QaItem, QaStrategy } from "./schema";

export interface CreateQaSetInput {
  userId: string;
  resumeId: string;
  jobId: string;
  strategy: QaStrategy;
  items: QaItem[];
}

export class InterviewQaRepository {
  constructor(private db: DrizzleD1) {}

  async create(input: CreateQaSetInput): Promise<QaSetRow> {
    const [row] = await this.db
      .insert(qaSets)
      .values({
        id: nanoid(),
        userId: input.userId,
        resumeId: input.resumeId,
        jobId: input.jobId,
        strategy: input.strategy,
        items: input.items,
        createdAt: Date.now(),
      })
      .returning();
    return row;
  }

  async getById(userId: string, id: string): Promise<QaSetRow | null> {
    const rows = await this.db
      .select()
      .from(qaSets)
      .where(and(eq(qaSets.id, id), eq(qaSets.userId, userId)))
      .limit(1);
    return rows[0] ?? null;
  }

  async listForUser(
    userId: string,
    filter: { resumeId?: string; jobId?: string },
  ): Promise<QaSetRow[]> {
    const conds = [eq(qaSets.userId, userId)];
    if (filter.resumeId) conds.push(eq(qaSets.resumeId, filter.resumeId));
    if (filter.jobId) conds.push(eq(qaSets.jobId, filter.jobId));
    return this.db
      .select()
      .from(qaSets)
      .where(and(...conds))
      .orderBy(desc(qaSets.createdAt));
  }
}
