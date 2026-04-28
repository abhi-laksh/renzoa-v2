import { router } from "./trpc";
import { authRouter } from "../features/auth/router";

export const appRouter = router({
  auth: authRouter,
});

export type AppRouter = typeof appRouter;
