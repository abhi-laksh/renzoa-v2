import { router } from "./trpc";
import { authRouter } from "../features/auth/router";
import { interviewQaRouter } from "../features/interview-qa/router";
import { conceptsRouter } from "../features/concepts/router";
import { tailorRouter } from "../features/tailor/router";
import { coverLetterRouter } from "../features/cover-letter/router";

export const appRouter = router({
  auth: authRouter,
  interviewQa: interviewQaRouter,
  concepts: conceptsRouter,
  tailor: tailorRouter,
  coverLetter: coverLetterRouter,
});

export type AppRouter = typeof appRouter;
