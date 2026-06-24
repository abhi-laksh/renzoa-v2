import { router, protectedProcedure } from "../../trpc/trpc";
import {
  getResumeByUploadIdInput,
  getResumeInput,
  listResumesInput,
  listResumesOutput,
  resumeDetailSchema,
  resumeStatusInput,
  resumeStatusOutput,
} from "./schema";
import {
  getResume,
  getResumeByUploadId,
  getResumeStatus,
  listResumes,
} from "./service";

export const resumeRouter = router({
  list: protectedProcedure
    .input(listResumesInput)
    .output(listResumesOutput)
    .query(({ input, ctx }) =>
      listResumes(ctx.resumeRepo, ctx.user.id, input.limit, input.cursor),
    ),

  get: protectedProcedure
    .input(getResumeInput)
    .output(resumeDetailSchema)
    .query(({ input, ctx }) => getResume(ctx.resumeRepo, ctx.user.id, input.resumeId)),

  getByUploadId: protectedProcedure
    .input(getResumeByUploadIdInput)
    .output(resumeDetailSchema)
    .query(({ input, ctx }) =>
      getResumeByUploadId(ctx.resumeRepo, ctx.user.id, input.uploadId),
    ),

  status: protectedProcedure
    .input(resumeStatusInput)
    .output(resumeStatusOutput)
    .query(({ input, ctx }) =>
      getResumeStatus(ctx.resumeRepo, ctx.uploadRepo, ctx.user.id, input.uploadId),
    ),
});
