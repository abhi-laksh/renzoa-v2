import { z } from "zod";
import { router, protectedProcedure } from "../../trpc/trpc";
import {
  attachArtifactInput,
  createJobInput,
  deleteJobInput,
  DEFAULT_MAX_JD_BYTES,
  getJobInput,
  getJobOutput,
  listJobsInput,
  listJobsOutput,
} from "./schema";
import {
  attachArtifact,
  createJob,
  deleteJob,
  getJobWithArtifacts,
  listJobs,
} from "./service";

function maxJdBytes(env: { MAX_JD_BYTES?: string }): number {
  const raw = env.MAX_JD_BYTES;
  if (!raw) return DEFAULT_MAX_JD_BYTES;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_MAX_JD_BYTES;
}

export const jobsRouter = router({
  create: protectedProcedure
    .input(createJobInput)
    .output(z.object({ jobId: z.string() }))
    .mutation(({ input, ctx }) =>
      createJob(input, {
        repo: ctx.jobsRepo,
        userId: ctx.user.id,
        maxJdBytes: maxJdBytes(ctx.env),
      }),
    ),

  list: protectedProcedure
    .input(listJobsInput)
    .output(listJobsOutput)
    .query(({ input, ctx }) =>
      listJobs(ctx.jobsRepo, ctx.user.id, input.limit, input.cursor),
    ),

  get: protectedProcedure
    .input(getJobInput)
    .output(getJobOutput)
    .query(({ input, ctx }) =>
      getJobWithArtifacts(ctx.jobsRepo, ctx.artifactsRepo, ctx.user.id, input.jobId),
    ),

  delete: protectedProcedure
    .input(deleteJobInput)
    .output(z.object({ ok: z.literal(true) }))
    .mutation(({ input, ctx }) =>
      deleteJob(ctx.jobsRepo, ctx.user.id, input.jobId),
    ),

  attachArtifact: protectedProcedure
    .input(attachArtifactInput)
    .output(z.object({ ok: z.literal(true) }))
    .mutation(({ input, ctx }) =>
      attachArtifact(ctx.jobsRepo, ctx.artifactsRepo, ctx.user.id, input),
    ),
});
