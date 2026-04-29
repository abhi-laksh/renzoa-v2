import { router } from "./trpc";
import { authRouter } from "../features/auth/router";
import { linkedinRouter } from "../features/linkedin-sync/router";

export const appRouter = router({
  auth: authRouter,
  linkedin: linkedinRouter,
});

export type AppRouter = typeof appRouter;
