import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, protectedProcedure } from "../../trpc/trpc";
import { ResumeRepository } from "./repository";
import {
  resumeRowSchema,
  resumeSummarySchema,
  getResumeInput,
  updateResumeInput,
} from "./schema";
import type { ResumeRow } from "../../db/schema";

function rowToDto(row: ResumeRow) {
  return {
    id: row.id,
    userId: row.userId,
    uploadId: row.uploadId,
    parseStatus: row.parseStatus,
    json: row.json,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export const resumeRouter = router({
  list: protectedProcedure
    .output(z.array(resumeSummarySchema))
    .query(async ({ ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const rows = await repo.listByUser(ctx.user.id);
      return rows.map((r) => ({
        id: r.id,
        userId: r.userId,
        uploadId: r.uploadId,
        parseStatus: r.parseStatus,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }));
    }),

  get: protectedProcedure
    .input(getResumeInput)
    .output(resumeRowSchema)
    .query(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.getById(ctx.user.id, input.id);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return rowToDto(row);
    }),

  update: protectedProcedure
    .input(updateResumeInput)
    .output(resumeRowSchema)
    .mutation(async ({ input, ctx }) => {
      const repo = new ResumeRepository(ctx.db);
      const row = await repo.updateJson(ctx.user.id, input.id, input.data);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
      return rowToDto(row);
    }),
});