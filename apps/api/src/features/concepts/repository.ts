import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { DrizzleD1 } from "../../db/client";
import { topicSets, type TopicSetRow } from "../../db/schema";
import type { TopicStrategy } from "./schema";

export interface CreateTopicSetInput {
  userId: string;
  resumeId: string;
  jobId: string;
  strategy: TopicStrategy;
  topics: string[];
}

export class ConceptsRepository {
  constructor(private db: DrizzleD1) {}

  async create(input: CreateTopicSetInput): Promise<TopicSetRow> {
    const [row] = await this.db
      .insert(topicSets)
      .values({
        id: nanoid(),
        userId: input.userId,
        resumeId: input.resumeId,
        jobId: input.jobId,
        strategy: input.strategy,
        topics: input.topics,
        createdAt: Date.now(),
      })
      .returning();
    return row;
  }

  async getById(userId: string, id: string): Promise<TopicSetRow | null> {
    const rows = await this.db
      .select()
      .from(topicSets)
      .where(and(eq(topicSets.id, id), eq(topicSets.userId, userId)))
      .limit(1);
    return rows[0] ?? null;
  }

  async listForUser(
    userId: string,
    filter: { resumeId?: string; jobId?: string },
  ): Promise<TopicSetRow[]> {
    const conds = [eq(topicSets.userId, userId)];
    if (filter.resumeId) conds.push(eq(topicSets.resumeId, filter.resumeId));
    if (filter.jobId) conds.push(eq(topicSets.jobId, filter.jobId));
    return this.db
      .select()
      .from(topicSets)
      .where(and(...conds))
      .orderBy(desc(topicSets.createdAt));
  }
}
