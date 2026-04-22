import { and, count, eq, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { createDb } from "../db/index";
import { resumeSections, resumes } from "../db/schema";
import type {
  CreateResumeInput,
  CreateSectionInput,
  ResumeDetailDto,
  ResumeSectionDto,
  ResumeSectionType,
  ResumeStatus,
  ResumeSummaryDto,
  UpdateResumeStatusInput,
} from "./resume.dto";

type Db = ReturnType<typeof createDb>;

function toResumeSummary(row: typeof resumes.$inferSelect): ResumeSummaryDto {
  return {
    id: row.id,
    title: row.title,
    status: row.status as ResumeStatus,
    sourceType: row.sourceType as ResumeSummaryDto["sourceType"],
    createdAt: new Date(row.createdAt).toISOString(),
    updatedAt: new Date(row.updatedAt).toISOString(),
  };
}

function toSectionDto(row: typeof resumeSections.$inferSelect): ResumeSectionDto {
  return {
    id: row.id,
    type: row.type as ResumeSectionType,
    order: row.order,
    data: JSON.parse(row.data) as Record<string, unknown>,
  };
}

export function createResumeRepository(db: Db) {
  return {
    async create(input: CreateResumeInput): Promise<ResumeSummaryDto> {
      const id = nanoid();
      const now = new Date();

      await db.insert(resumes).values({
        id,
        userId: input.userId,
        title: input.title,
        status: "uploading",
        sourceType: "upload",
        originalFileKey: input.originalFileKey,
        originalFileName: input.originalFileName,
        createdAt: now,
        updatedAt: now,
      });

      const row = await db.query.resumes.findFirst({ where: eq(resumes.id, id) });
      if (!row) throw new Error("Failed to create resume");
      return toResumeSummary(row);
    },

    async updateStatus(
      resumeId: string,
      input: UpdateResumeStatusInput,
    ): Promise<void> {
      await db
        .update(resumes)
        .set({
          status: input.status,
          rawText: input.rawText,
          errorMessage: input.errorMessage,
          updatedAt: new Date(),
        })
        .where(eq(resumes.id, resumeId));
    },

    async findById(resumeId: string): Promise<ResumeDetailDto | null> {
      const row = await db.query.resumes.findFirst({
        where: eq(resumes.id, resumeId),
      });
      if (!row) return null;

      const sections = await db.query.resumeSections.findMany({
        where: eq(resumeSections.resumeId, resumeId),
        orderBy: resumeSections.order,
      });

      return {
        ...toResumeSummary(row),
        originalFileName: row.originalFileName ?? null,
        sections: sections.map(toSectionDto),
      };
    },

    async findByIdRaw(resumeId: string) {
      return db.query.resumes.findFirst({ where: eq(resumes.id, resumeId) });
    },

    async findManyByUser(
      userId: string,
      opts: { page: number; limit: number; status?: ResumeStatus },
    ): Promise<{ data: ResumeSummaryDto[]; total: number }> {
      const conditions = [eq(resumes.userId, userId)];
      if (opts.status) {
        conditions.push(eq(resumes.status, opts.status));
      }
      const where = and(...conditions);
      const offset = (opts.page - 1) * opts.limit;

      const [rows, [totalRow]] = await Promise.all([
        db
          .select()
          .from(resumes)
          .where(where)
          .orderBy(sql`${resumes.createdAt} DESC`)
          .limit(opts.limit)
          .offset(offset),
        db.select({ total: count() }).from(resumes).where(where),
      ]);

      return {
        data: rows.map(toResumeSummary),
        total: totalRow?.total ?? 0,
      };
    },

    async deleteById(resumeId: string): Promise<void> {
      await db.delete(resumes).where(eq(resumes.id, resumeId));
    },

    async createSections(inputs: CreateSectionInput[]): Promise<void> {
      if (inputs.length === 0) return;
      const now = new Date();
      await db.insert(resumeSections).values(
        inputs.map((s) => ({
          id: nanoid(),
          resumeId: s.resumeId,
          type: s.type,
          order: s.order,
          data: JSON.stringify(s.data),
          createdAt: now,
          updatedAt: now,
        })),
      );
    },

    async deleteSectionsByResumeId(resumeId: string): Promise<void> {
      await db.delete(resumeSections).where(eq(resumeSections.resumeId, resumeId));
    },
  };
}

export type ResumeRepository = ReturnType<typeof createResumeRepository>;
