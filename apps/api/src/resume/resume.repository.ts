import { and, count, eq } from "drizzle-orm";
import { resumeSections, resumes } from "../db/schema";
import type { createDb } from "../db/index";
import type { ResumeRepository } from "./resume.types";

function toResumeDto(row: typeof resumes.$inferSelect) {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    status: row.status,
    sourceType: row.sourceType,
    originalFileKey: row.originalFileKey ?? null,
    originalFileName: row.originalFileName ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  } as const;
}

function toSectionDto(row: typeof resumeSections.$inferSelect) {
  return {
    id: row.id,
    resumeId: row.resumeId,
    type: row.type,
    order: row.order,
    data: JSON.parse(row.data) as Record<string, unknown>,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  } as const;
}

export function createResumeRepository(db: ReturnType<typeof createDb>): ResumeRepository {
  return {
    async createResume(input) {
      const now = new Date();
      await db.insert(resumes).values({
        id: input.id,
        userId: input.userId,
        title: input.title,
        status: input.status,
        sourceType: input.sourceType,
        originalFileKey: input.originalFileKey ?? null,
        originalFileName: input.originalFileName ?? null,
        rawText: null,
        createdAt: now,
        updatedAt: now,
      });

      const row = await db.query.resumes.findFirst({ where: eq(resumes.id, input.id) });
      if (!row) throw new Error("Resume not found after insert");
      return toResumeDto(row);
    },

    async updateResumeStatus(id, status, extra) {
      await db
        .update(resumes)
        .set({
          status,
          rawText: extra?.rawText ?? undefined,
          updatedAt: new Date(),
        })
        .where(eq(resumes.id, id));
    },

    async findResumeById(id) {
      const row = await db.query.resumes.findFirst({ where: eq(resumes.id, id) });
      return row ? toResumeDto(row) : null;
    },

    async findResumeWithSections(id) {
      const row = await db.query.resumes.findFirst({
        where: eq(resumes.id, id),
        with: { resumeSections: { orderBy: (s, { asc }) => [asc(s.order)] } },
      });

      if (!row) return null;

      return {
        ...toResumeDto(row),
        sections: row.resumeSections.map(toSectionDto),
      };
    },

    async listResumesByUser(userId, { page, limit, status }) {
      const conditions = [eq(resumes.userId, userId)];
      if (status) conditions.push(eq(resumes.status, status));
      const where = and(...conditions);

      const [rows, [{ value: total }]] = await Promise.all([
        db.query.resumes.findMany({
          where,
          orderBy: (r, { desc }) => [desc(r.createdAt)],
          limit,
          offset: (page - 1) * limit,
        }),
        db.select({ value: count() }).from(resumes).where(where),
      ]);

      return {
        items: rows.map(toResumeDto),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },

    async deleteResume(id) {
      await db.delete(resumes).where(eq(resumes.id, id));
    },

    async createSection(input) {
      const now = new Date();
      await db.insert(resumeSections).values({
        id: input.id,
        resumeId: input.resumeId,
        type: input.type,
        order: input.order,
        data: JSON.stringify(input.data),
        createdAt: now,
        updatedAt: now,
      });

      const row = await db.query.resumeSections.findFirst({
        where: eq(resumeSections.id, input.id),
      });
      if (!row) throw new Error("Section not found after insert");
      return toSectionDto(row);
    },

    async deleteAllSections(resumeId) {
      await db.delete(resumeSections).where(eq(resumeSections.resumeId, resumeId));
    },
  };
}
