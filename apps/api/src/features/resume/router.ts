import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";
import {
  getResumeInput,
  getResumeOutput,
  listResumesInput,
  listResumesOutput,
  type GetResumeOutput,
  type ResumeSummary,
} from "./schema";
import type { ResumeRow } from "../../db/schema";

/** Best-effort parse of the stored json blob; returns null on any failure. */
function parseJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Derive a human title: explicit title column, else basics.name from json. */
function deriveTitle(row: ResumeRow): string | null {
  if (row.title) return row.title;
  const json = parseJson(row.json);
  if (json && typeof json === "object") {
    const basics = (json as { basics?: { name?: unknown } }).basics;
    if (basics && typeof basics.name === "string" && basics.name.length > 0) {
      return basics.name;
    }
  }
  return null;
}

function toSummary(row: ResumeRow): ResumeSummary {
  return {
    id: row.id,
    title: deriveTitle(row),
    parseStatus: row.parseStatus,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export const resumesRouter = router({
  list: protectedProcedure
    .input(listResumesInput)
    .output(listResumesOutput)
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const page = await repo.findManyByUser(
        ctx.user.id,
        input.limit,
        input.cursor,
      );
      return {
        items: page.items.map(toSummary),
        nextCursor: page.nextCursor,
      };
    }),

  get: protectedProcedure
    .input(getResumeInput)
    .output(getResumeOutput)
    .query(async ({ input, ctx }): Promise<GetResumeOutput> => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.findByIdForUser(ctx.user.id, input.resumeId);
      if (!row) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      }
      return {
        id: row.id,
        userId: row.userId,
        uploadId: row.uploadId,
        title: deriveTitle(row),
        parseStatus: row.parseStatus,
        content: parseJson(row.json),
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    }),
});
