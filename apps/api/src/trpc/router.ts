import { router } from "./trpc";
import { authRouter } from "../features/auth/router";
import { jobsRouter } from "../features/jobs/router";

export const appRouter = router({
  auth: authRouter,
  jobs: jobsRouter,
});

export type AppRouter = typeof appRouter;
