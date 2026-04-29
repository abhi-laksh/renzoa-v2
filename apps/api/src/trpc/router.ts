import { router } from "./trpc";
import { authRouter } from "../features/auth/router";
import { uploadRouter } from "../features/upload/router";

export const appRouter = router({
  auth: authRouter,
  upload: uploadRouter,
});

export type AppRouter = typeof appRouter;
