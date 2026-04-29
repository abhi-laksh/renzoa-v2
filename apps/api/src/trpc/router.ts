import { router } from "./trpc";
import { authRouter } from "../features/auth/router";
import { interviewQaRouter } from "../features/interview-qa/router";
import { conceptsRouter } from "../features/concepts/router";

export const appRouter = router({
  auth: authRouter,
  interviewQa: interviewQaRouter,
  concepts: conceptsRouter,
});

export type AppRouter = typeof appRouter;
