import { and, count, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { resumeSections, resumes } from "../db/schema";
import type { createDb } from "../db/index";
import type { LlmParsedResume, ListResumesQuery, ResumeDetailDto, ResumeDto, ResumeListItemDto } from "./resume.dto";
import type { ResumeRepository } from "./resume.types";

function epochToIso(epoch: number): string {
  return new Date(epoch).toISOString();
}

export function createResumeRepository(db: ReturnType<typeof createDb>): ResumeRepository {
  return {
    async createResume(params) {
      const now = Date.now();

      await db.insert(resumes).values({
        id: params.id,
        userId: params.userId,
        title: params.title,
        status: params.status,
        sourceType: params.sourceType,
        originalFileKey: params.originalFileKey ?? null,
        originalFileName: params.originalFileName ?? null,
        rawText: null,
        errorMessage: null,
        createdAt: now,
        updatedAt: now,
      });

      const record = await db.query.resumes.findFirst({
        where: eq(resumes.id, params.id),
      });

      if (!record) {
        throw new Error("Failed to create resume");
      }

      return record as ResumeDto;
    },

    async findResumeById(id) {
      const record = await db.query.resumes.findFirst({
        where: eq(resumes.id, id),
      });

      return record ? (record as ResumeDto) : null;
    },

    async findResumesByUserId(userId, query) {
      const { page, limit, status } = query;
      const offset = (page - 1) * limit;

      const conditions = [eq(resumes.userId, userId)];

      if (status) {
        conditions.push(eq(resumes.status, status));
      }

      const where = and(...conditions);

      const [items, totalResult] = await Promise.all([
        db.query.resumes.findMany({
          where,
          limit,
          offset,
          orderBy: (t, { desc }) => [desc(t.createdAt)],
        }),
        db.select({ value: count() }).from(resumes).where(where),
      ]);

      const total = totalResult[0]?.value ?? 0;

      return {
        items: items.map((r) => ({
          id: r.id,
          title: r.title,
          status: r.status,
          sourceType: r.sourceType,
          createdAt: epochToIso(r.createdAt),
          updatedAt: epochToIso(r.updatedAt),
        })),
        total,
      };
    },

    async updateResumeStatus(id, status, extras) {
      const now = Date.now();
      await db
        .update(resumes)
        .set({
          status,
          updatedAt: now,
          ...(extras?.rawText !== undefined ? { rawText: extras.rawText } : {}),
          ...(extras?.errorMessage !== undefined ? { errorMessage: extras.errorMessage } : {}),
        })
        .where(eq(resumes.id, id));
    },

    async deleteResume(id) {
      await db.delete(resumes).where(eq(resumes.id, id));
    },

    async saveParsedSections(resumeId, sections) {
      const now = Date.now();

      // Delete existing sections first
      await db.delete(resumeSections).where(eq(resumeSections.resumeId, resumeId));

      if (sections.length === 0) {
        return;
      }

      await db.insert(resumeSections).values(
        sections.map((s) => ({
          id: nanoid(),
          resumeId,
          type: s.type,
          order: s.order,
          data: JSON.stringify(s.data),
          createdAt: now,
          updatedAt: now,
        })),
      );
    },

    async findResumeWithSections(id) {
      const resume = await db.query.resumes.findFirst({
        where: eq(resumes.id, id),
      });

      if (!resume) {
        return null;
      }

      const sections = await db.query.resumeSections.findMany({
        where: eq(resumeSections.resumeId, id),
        orderBy: (t, { asc }) => [asc(t.order)],
      });

      return {
        id: resume.id,
        title: resume.title,
        status: resume.status,
        sourceType: resume.sourceType,
        originalFileName: resume.originalFileName,
        originalFileKey: resume.originalFileKey,
        createdAt: epochToIso(resume.createdAt),
        updatedAt: epochToIso(resume.updatedAt),
        sections: sections.map((s) => ({
          id: s.id,
          type: s.type,
          order: s.order,
          data: JSON.parse(s.data) as Record<string, unknown>,
        })),
      } as ResumeDetailDto;
    },
  };
}
