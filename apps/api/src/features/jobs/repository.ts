import { and, desc, eq, lt, or, type SQL } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { DrizzleD1 } from "../../db/client";
import { jobs, type JobRow } from "../../db/schema";
import type { Job } from "./schema";

export interface CreateJobInput {
  userId: string;
  title: string;
  company: string;
  jdText: string;
  url?: string;
}

export interface ListPage {
  items: JobRow[];
  nextCursor: string | null;
}

function rowToJob(row: JobRow): Job {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    company: row.company ?? "",
    jdText: row.description,
    url: row.sourceUrl,
    createdAt: row.createdAt,
  };
}

function encodeCursor(row: JobRow): string {
  return btoa(`${row.createdAt}:${row.id}`);
}

function decodeCursor(cursor: string): { createdAt: number; id: string } | null {
  try {
    const decoded = atob(cursor);
    const [createdAt, id] = decoded.split(":");
    const ts = Number(createdAt);
    if (!Number.isFinite(ts) || !id) return null;
    return { createdAt: ts, id };
  } catch {
    return null;
  }
}

export class JobsRepository {
  constructor(private db: DrizzleD1) {}

  async create(input: CreateJobInput): Promise<Job> {
    const now = Date.now();
    const [row] = await this.db
      .insert(jobs)
      .values({
        id: nanoid(),
        userId: input.userId,
        title: input.title,
        company: input.company,
        description: input.jdText,
        sourceUrl: input.url ?? null,
        createdAt: now,
      })
      .returning();
    return rowToJob(row);
  }

  async list(userId: string, limit: number, cursor?: string): Promise<ListPage> {
    const decoded = cursor ? decodeCursor(cursor) : null;
    const conds: SQL[] = [eq(jobs.userId, userId)];
    if (decoded) {
      const olderTs = lt(jobs.createdAt, decoded.createdAt);
      const sameTsTiebreak = and(
        eq(jobs.createdAt, decoded.createdAt),
        lt(jobs.id, decoded.id),
      );
      const after = or(olderTs, sameTsTiebreak);
      if (!after) {
        throw new Error("cursor predicate build failed");
      }
      conds.push(after);
    }
    const rows = await this.db
      .select()
      .from(jobs)
      .where(and(...conds))
      .orderBy(desc(jobs.createdAt), desc(jobs.id))
      .limit(limit + 1);

    const hasMore = rows.length > limit;
    const page = hasMore ? rows.slice(0, limit) : rows;
    const last = page[page.length - 1];
    return {
      items: page,
      nextCursor: hasMore && last ? encodeCursor(last) : null,
    };
  }

  async findById(userId: string, jobId: string): Promise<Job | null> {
    const row = await this.getJobById(userId, jobId);
    return row ? rowToJob(row) : null;
  }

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

  async delete(userId: string, jobId: string): Promise<boolean> {
    const result = await this.db
      .delete(jobs)
      .where(and(eq(jobs.userId, userId), eq(jobs.id, jobId)))
      .returning({ id: jobs.id });
    return result.length > 0;
  }
}
