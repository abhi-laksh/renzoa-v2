import { router } from "./trpc";
import { authRouter } from "../features/auth/router";
import { uploadRouter } from "../features/upload/router";
import { jobsRouter } from "../features/jobs/router";
import { tailorRouter } from "../features/tailor/router";
import { coverLetterRouter } from "../features/cover-letter/router";

export const appRouter = router({
  auth: authRouter,
  upload: uploadRouter,
  jobs: jobsRouter,
  tailor: tailorRouter,
  coverLetter: coverLetterRouter,
});

export type AppRouter = typeof appRouter;
