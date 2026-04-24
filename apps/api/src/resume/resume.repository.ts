import { and, desc, eq, sql } from "drizzle-orm";
import { resumeSections, resumes } from "../db/schema";
import type { createDb } from "../db/index";
import type { ResumeSourceType, ResumeStatus } from "./resume.dto";
import type { SectionType } from "./resume.schema";

export interface ResumeRow {
  id: string;
  userId: string;
  title: string;
  status: ResumeStatus;
  sourceType: ResumeSourceType;
  originalFileKey: string | null;
  originalFileName: string | null;
  rawText: string | null;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ResumeSectionRow {
  id: string;
  resumeId: string;
  type: SectionType;
  order: number;
  data: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ResumeSectionInput {
  id: string;
  type: SectionType;
  order: number;
  data: unknown;
}

type Db = ReturnType<typeof createDb>;

export function createResumeRepository(db: Db) {
  async function createResume(row: {
    id: string;
    userId: string;
    title: string;
    status: ResumeStatus;
    sourceType: ResumeSourceType;
    originalFileKey: string;
    originalFileName: string;
  }): Promise<ResumeRow> {
    const now = new Date();
    const values = {
      ...row,
      rawText: null as string | null,
      errorMessage: null as string | null,
      createdAt: now,
      updatedAt: now,
    };
    await db.insert(resumes).values(values);
    return values as ResumeRow;
  }

  async function getResumeById(id: string): Promise<ResumeRow | null> {
    const row = await db.query.resumes.findFirst({ where: eq(resumes.id, id) });
    return (row ?? null) as ResumeRow | null;
  }

  async function listResumesByUser(args: {
    userId: string;
    page: number;
    limit: number;
    status?: ResumeStatus;
  }): Promise<{ items: ResumeRow[]; total: number }> {
    const where = args.status
      ? and(eq(resumes.userId, args.userId), eq(resumes.status, args.status))
      : eq(resumes.userId, args.userId);

    const offset = (args.page - 1) * args.limit;
    const items = (await db
      .select()
      .from(resumes)
      .where(where)
      .orderBy(desc(resumes.createdAt))
      .limit(args.limit)
      .offset(offset)) as ResumeRow[];

    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(resumes)
      .where(where);

    return { items, total: Number(count ?? 0) };
  }

  async function deleteResume(id: string): Promise<void> {
    await db.delete(resumes).where(eq(resumes.id, id));
  }

  async function updateResumeStatus(
    id: string,
    patch: { status: ResumeStatus; errorMessage?: string | null; rawText?: string | null },
  ): Promise<void> {
    const updates: Record<string, unknown> = {
      status: patch.status,
      updatedAt: new Date(),
    };
    if (patch.errorMessage !== undefined) updates.errorMessage = patch.errorMessage;
    if (patch.rawText !== undefined) updates.rawText = patch.rawText;
    await db.update(resumes).set(updates).where(eq(resumes.id, id));
  }

  async function getSectionsForResume(resumeId: string): Promise<ResumeSectionRow[]> {
    const rows = await db
      .select()
      .from(resumeSections)
      .where(eq(resumeSections.resumeId, resumeId))
      .orderBy(resumeSections.order);
    return rows as ResumeSectionRow[];
  }

  async function replaceResumeSections(
    resumeId: string,
    sections: ResumeSectionInput[],
    status: ResumeStatus,
  ): Promise<void> {
    await db.transaction(async (tx) => {
      await tx.delete(resumeSections).where(eq(resumeSections.resumeId, resumeId));
      const now = new Date();
      if (sections.length > 0) {
        await tx.insert(resumeSections).values(
          sections.map((s) => ({
            id: s.id,
            resumeId,
            type: s.type,
            order: s.order,
            data: JSON.stringify(s.data),
            createdAt: now,
            updatedAt: now,
          })),
        );
      }
      await tx
        .update(resumes)
        .set({ status, updatedAt: now, errorMessage: null })
        .where(eq(resumes.id, resumeId));
    });
  }

  return {
    createResume,
    getResumeById,
    listResumesByUser,
    deleteResume,
    updateResumeStatus,
    getSectionsForResume,
    replaceResumeSections,
  };
}

export type ResumeRepository = ReturnType<typeof createResumeRepository>;
