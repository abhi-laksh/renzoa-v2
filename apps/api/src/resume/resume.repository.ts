import { and, count, eq, sql } from "drizzle-orm";
import { resumeSections, resumes } from "../db/schema";
import type { createDb } from "../db/index";
import type { ResumeRepository, ResumeSourceType, ResumeStatus, SectionType } from "./resume.types";

export function createResumeRepository(db: ReturnType<typeof createDb>): ResumeRepository {
  return {
    async create(data) {
      const now = new Date();
      await db.insert(resumes).values({
        id: data.id,
        userId: data.userId,
        title: data.title,
        status: data.status,
        sourceType: data.sourceType,
        originalFileKey: data.originalFileKey ?? null,
        originalFileName: data.originalFileName ?? null,
        rawText: null,
        createdAt: now,
        updatedAt: now,
      });

      const record = await db.query.resumes.findFirst({
        where: eq(resumes.id, data.id),
      });

      if (!record) {
        throw new Error(`Failed to create resume with id ${data.id}`);
      }

      return record;
    },

    async findById(id) {
      const record = await db.query.resumes.findFirst({ where: eq(resumes.id, id) });
      return record ?? null;
    },

    async findByIdAndUserId(id, userId) {
      const record = await db.query.resumes.findFirst({
        where: and(eq(resumes.id, id), eq(resumes.userId, userId)),
      });
      return record ?? null;
    },

    async findByUserId(userId, { page, limit, status }) {
      const offset = (page - 1) * limit;

      const whereClause = status
        ? and(eq(resumes.userId, userId), eq(resumes.status, status))
        : eq(resumes.userId, userId);

      const [items, totalResult] = await Promise.all([
        db.query.resumes.findMany({
          where: whereClause,
          orderBy: (r, { desc }) => [desc(r.createdAt)],
          limit,
          offset,
        }),
        db.select({ total: count() }).from(resumes).where(whereClause),
      ]);

      return { items, total: totalResult[0]?.total ?? 0 };
    },

    async updateStatus(id, status, extra) {
      await db
        .update(resumes)
        .set({
          status,
          ...(extra?.rawText !== undefined ? { rawText: extra.rawText } : {}),
          updatedAt: new Date(),
        })
        .where(eq(resumes.id, id));
    },

    async delete(id) {
      await db.delete(resumes).where(eq(resumes.id, id));
    },

    async createSection(data) {
      const now = new Date();
      await db.insert(resumeSections).values({
        id: data.id,
        resumeId: data.resumeId,
        type: data.type,
        order: data.order,
        data: data.data,
        createdAt: now,
        updatedAt: now,
      });

      const record = await db.query.resumeSections.findFirst({
        where: eq(resumeSections.id, data.id),
      });

      if (!record) {
        throw new Error(`Failed to create section with id ${data.id}`);
      }

      return record;
    },

    async deleteSectionsByResumeId(resumeId) {
      await db.delete(resumeSections).where(eq(resumeSections.resumeId, resumeId));
    },

    async findSectionsByResumeId(resumeId) {
      return db.query.resumeSections.findMany({
        where: eq(resumeSections.resumeId, resumeId),
        orderBy: (s, { asc }) => [asc(s.order)],
      });
    },
  };
}
