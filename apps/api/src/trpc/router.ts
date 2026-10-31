import { router } from "./trpc";
import { authRouter } from "../features/auth/router";
import { uploadRouter } from "../features/upload/router";
import { resumeRouter } from "../features/resume/router";
import { linkedinRouter } from "../features/linkedin-sync/router";
import { jobsRouter } from "../features/jobs/router";
import { tailorRouter } from "../features/tailor/router";
import { coverLetterRouter } from "../features/cover-letter/router";
import { interviewQaRouter } from "../features/interview-qa/router";
import { conceptsRouter } from "../features/concepts/router";

export const appRouter = router({
  auth: authRouter,
  upload: uploadRouter,
  resume: resumeRouter,
  linkedin: linkedinRouter,
  jobs: jobsRouter,
  tailor: tailorRouter,
  coverLetter: coverLetterRouter,
  interviewQa: interviewQaRouter,
  concepts: conceptsRouter,
});

export type AppRouter = typeof appRouter;
