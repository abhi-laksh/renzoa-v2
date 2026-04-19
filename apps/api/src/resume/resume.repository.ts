import { and, count, desc, eq } from "drizzle-orm";
import type { createDb } from "../db/index";
import { resumeSections, resumes } from "../db/schema";
import type { ResumeSectionDto, ResumeSummaryDto } from "./resume.dto";
import type { SectionType } from "./section.schema";

type Db = ReturnType<typeof createDb>;

function toResumeSummaryDto(row: typeof resumes.$inferSelect): ResumeSummaryDto {
  return {
    id: row.id,
    title: row.title,
    status: row.status,
    sourceType: row.sourceType,
    originalFileName: row.originalFileName,
    createdAt: new Date(row.createdAt).toISOString(),
    updatedAt: new Date(row.updatedAt).toISOString(),
  };
}

function toSectionDto(row: typeof resumeSections.$inferSelect): ResumeSectionDto {
  return {
    id: row.id,
    type: row.type as SectionType,
    order: row.order,
    data: JSON.parse(row.data),
    createdAt: new Date(row.createdAt).toISOString(),
    updatedAt: new Date(row.updatedAt).toISOString(),
  };
}

export interface ResumeRepository {
  create(params: {
    id: string;
    userId: string;
    title: string;
    status: "uploading" | "parsing" | "parsed" | "failed";
    sourceType: "upload" | "linkedin" | "manual";
    originalFileKey?: string;
    originalFileName?: string;
  }): Promise<ResumeSummaryDto>;

  findById(id: string): Promise<(typeof resumes.$inferSelect) | null>;
  findSummaryById(id: string): Promise<ResumeSummaryDto | null>;
  findWithSections(id: string): Promise<{
    resume: ResumeSummaryDto;
    sections: ResumeSectionDto[];
  } | null>;

  listByUser(params: {
    userId: string;
    page: number;
    limit: number;
    status?: string;
  }): Promise<{ rows: ResumeSummaryDto[]; total: number }>;

  updateStatus(
    id: string,
    status: "uploading" | "parsing" | "parsed" | "failed",
    extra?: { rawText?: string; errorMessage?: string },
  ): Promise<void>;

  updateTitle(id: string, title: string): Promise<ResumeSummaryDto | null>;

  deleteById(id: string): Promise<void>;

  createSection(params: {
    id: string;
    resumeId: string;
    type: SectionType;
    order: number;
    data: unknown;
  }): Promise<ResumeSectionDto>;

  updateSection(id: string, data: unknown): Promise<ResumeSectionDto | null>;

  reorderSections(resumeId: string, orderedIds: string[]): Promise<void>;

  deleteSection(id: string): Promise<void>;

  findSectionById(id: string): Promise<ResumeSectionDto | null>;

  countSectionsByType(resumeId: string, type: SectionType): Promise<number>;

  maxSectionOrder(resumeId: string): Promise<number>;
}

export function createResumeRepository(db: Db): ResumeRepository {
  return {
    async create(params) {
      const now = new Date();
      await db.insert(resumes).values({
        id: params.id,
        userId: params.userId,
        title: params.title,
        status: params.status,
        sourceType: params.sourceType,
        originalFileKey: params.originalFileKey ?? null,
        originalFileName: params.originalFileName ?? null,
        createdAt: now,
        updatedAt: now,
      });
      const row = await db.select().from(resumes).where(eq(resumes.id, params.id)).get();
      return toResumeSummaryDto(row!);
    },

    async findById(id) {
      const row = await db.select().from(resumes).where(eq(resumes.id, id)).get();
      return row ?? null;
    },

    async findSummaryById(id) {
      const row = await db.select().from(resumes).where(eq(resumes.id, id)).get();
      return row ? toResumeSummaryDto(row) : null;
    },

    async findWithSections(id) {
      const resume = await db.select().from(resumes).where(eq(resumes.id, id)).get();
      if (!resume) return null;

      const sections = await db
        .select()
        .from(resumeSections)
        .where(eq(resumeSections.resumeId, id))
        .orderBy(resumeSections.order)
        .all();

      return {
        resume: toResumeSummaryDto(resume),
        sections: sections.map(toSectionDto),
      };
    },

    async listByUser({ userId, page, limit, status }) {
      const offset = (page - 1) * limit;
      const conditions = [eq(resumes.userId, userId)];
      if (status) {
        conditions.push(
          eq(
            resumes.status,
            status as "uploading" | "parsing" | "parsed" | "failed",
          ),
        );
      }

      const [rows, [{ value: total }]] = await Promise.all([
        db
          .select()
          .from(resumes)
          .where(and(...conditions))
          .orderBy(desc(resumes.createdAt))
          .limit(limit)
          .offset(offset)
          .all(),
        db
          .select({ value: count() })
          .from(resumes)
          .where(and(...conditions))
          .all(),
      ]);

      return { rows: rows.map(toResumeSummaryDto), total };
    },

    async updateStatus(id, status, extra) {
      await db
        .update(resumes)
        .set({
          status,
          rawText: extra?.rawText,
          errorMessage: extra?.errorMessage,
          updatedAt: new Date(),
        })
        .where(eq(resumes.id, id));
    },

    async updateTitle(id, title) {
      await db.update(resumes).set({ title, updatedAt: new Date() }).where(eq(resumes.id, id));
      const row = await db.select().from(resumes).where(eq(resumes.id, id)).get();
      return row ? toResumeSummaryDto(row) : null;
    },

    async deleteById(id) {
      await db.delete(resumes).where(eq(resumes.id, id));
    },

    async createSection(params) {
      const now = new Date();
      await db.insert(resumeSections).values({
        id: params.id,
        resumeId: params.resumeId,
        type: params.type,
        order: params.order,
        data: JSON.stringify(params.data),
        createdAt: now,
        updatedAt: now,
      });
      const row = await db
        .select()
        .from(resumeSections)
        .where(eq(resumeSections.id, params.id))
        .get();
      return toSectionDto(row!);
    },

    async updateSection(id, data) {
      await db
        .update(resumeSections)
        .set({ data: JSON.stringify(data), updatedAt: new Date() })
        .where(eq(resumeSections.id, id));
      const row = await db
        .select()
        .from(resumeSections)
        .where(eq(resumeSections.id, id))
        .get();
      return row ? toSectionDto(row) : null;
    },

    async reorderSections(resumeId, orderedIds) {
      await Promise.all(
        orderedIds.map((id, index) =>
          db
            .update(resumeSections)
            .set({ order: index, updatedAt: new Date() })
            .where(and(eq(resumeSections.id, id), eq(resumeSections.resumeId, resumeId))),
        ),
      );
    },

    async deleteSection(id) {
      await db.delete(resumeSections).where(eq(resumeSections.id, id));
    },

    async findSectionById(id) {
      const row = await db
        .select()
        .from(resumeSections)
        .where(eq(resumeSections.id, id))
        .get();
      return row ? toSectionDto(row) : null;
    },

    async countSectionsByType(resumeId, type) {
      const [{ value }] = await db
        .select({ value: count() })
        .from(resumeSections)
        .where(and(eq(resumeSections.resumeId, resumeId), eq(resumeSections.type, type)))
        .all();
      return value;
    },

    async maxSectionOrder(resumeId) {
      const rows = await db
        .select()
        .from(resumeSections)
        .where(eq(resumeSections.resumeId, resumeId))
        .all();
      if (rows.length === 0) return -1;
      return Math.max(...rows.map((r) => r.order));
    },
  };
}
