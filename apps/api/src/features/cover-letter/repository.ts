import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { DrizzleD1 } from "../../db/client";
import { coverLetters, type CoverLetterRow, type NewCoverLetterRow } from "../../db/schema";
import type { Tone } from "./schema";

export interface InsertCoverLetterInput {
  userId: string;
  resumeId: string;
  jobId: string;
  tone: Tone;
  strategy: string;
  body: string;
}

export class CoverLetterRepository {
  constructor(private db: DrizzleD1) {}

  async insert(input: InsertCoverLetterInput): Promise<CoverLetterRow> {
    const now = Date.now();
    const row: NewCoverLetterRow = {
      id: nanoid(),
      userId: input.userId,
      resumeId: input.resumeId,
      jobId: input.jobId,
      tone: input.tone,
      strategy: input.strategy,
      body: input.body,
      createdAt: now,
      updatedAt: now,
    };
    const [inserted] = await this.db.insert(coverLetters).values(row).returning();
    return inserted;
  }

  async getById(userId: string, id: string): Promise<CoverLetterRow | null> {
    const rows = await this.db
      .select()
      .from(coverLetters)
      .where(and(eq(coverLetters.id, id), eq(coverLetters.userId, userId)))
      .limit(1);
    return rows[0] ?? null;
  }

  async listByUser(userId: string): Promise<CoverLetterRow[]> {
    return this.db
      .select()
      .from(coverLetters)
      .where(eq(coverLetters.userId, userId))
      .orderBy(desc(coverLetters.createdAt));
  }

  async updateBody(userId: string, id: string, body: string): Promise<CoverLetterRow | null> {
    const [updated] = await this.db
      .update(coverLetters)
      .set({ body, updatedAt: Date.now() })
      .where(and(eq(coverLetters.id, id), eq(coverLetters.userId, userId)))
      .returning();
    return updated ?? null;
  }
}
