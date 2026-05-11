import { router } from "./trpc";
import { authRouter } from "../features/auth/router";
import { linkedinRouter } from "../features/linkedin-sync/router";
import { tailorRouter } from "../features/tailor/router";
import { coverLetterRouter } from "../features/cover-letter/router";

export const appRouter = router({
  auth: authRouter,
  linkedin: linkedinRouter,
  tailor: tailorRouter,
  coverLetter: coverLetterRouter,
});

export type AppRouter = typeof appRouter;
