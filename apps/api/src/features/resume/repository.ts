import { and, desc, eq, lt, or, type SQL } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { DrizzleD1 } from "../../db/client";
import { resumes, type ResumeRow } from "../../db/schema";
import type { ResumeJson } from "./schema";

export interface ResumeListPage {
  items: ResumeRow[];
  nextCursor: string | null;
}

function encodeCursor(row: ResumeRow): string {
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

  /** Per-user scoped lookup by id. Returns null if not owned by userId. */
  findByIdForUser(userId: string, resumeId: string): Promise<ResumeRow | null> {
    return this.getById(userId, resumeId);
  }

  /** Cursor-paginated list of a user's resumes, newest first. */
  async findManyByUser(
    userId: string,
    limit: number,
    cursor?: string,
  ): Promise<ResumeListPage> {
    const decoded = cursor ? decodeCursor(cursor) : null;
    const conds: SQL[] = [eq(resumes.userId, userId)];
    if (decoded) {
      const olderTs = lt(resumes.createdAt, decoded.createdAt);
      const sameTsTiebreak = and(
        eq(resumes.createdAt, decoded.createdAt),
        lt(resumes.id, decoded.id),
      );
      const after = or(olderTs, sameTsTiebreak);
      if (!after) {
        throw new Error("cursor predicate build failed");
      }
      conds.push(after);
    }
    const rows = await this.db
      .select()
      .from(resumes)
      .where(and(...conds))
      .orderBy(desc(resumes.createdAt), desc(resumes.id))
      .limit(limit + 1);

    const hasMore = rows.length > limit;
    const page = hasMore ? rows.slice(0, limit) : rows;
    const last = page[page.length - 1];
    return {
      items: page,
      nextCursor: hasMore && last ? encodeCursor(last) : null,
    };
  }

  async findByUploadId(userId: string, uploadId: string): Promise<ResumeRow | null> {
    const rows = await this.db
      .select()
      .from(resumes)
      .where(and(eq(resumes.userId, userId), eq(resumes.uploadId, uploadId)))
      .limit(1);
    return rows[0] ?? null;
  }

  async upsert(
    userId: string,
    uploadId: string,
    data: ResumeJson,
  ): Promise<ResumeRow> {
    const now = Date.now();
    const json = JSON.stringify(data);
    const id = nanoid();

    const [row] = await this.db
      .insert(resumes)
      .values({
        id,
        userId,
        uploadId,
        parseStatus: data.parseStatus,
        json,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: resumes.uploadId,
        set: {
          parseStatus: data.parseStatus,
          json,
          updatedAt: now,
        },
      })
      .returning();

    if (!row) {
      throw new Error("Resume upsert returned no row");
    }
    return row;
  }
}
