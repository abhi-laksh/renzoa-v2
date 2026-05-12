import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../../trpc/trpc";
import { createApify } from "../../adapters/apify";
import { ResumeRepository } from "../resume/repository";
import { linkedinSyncInput, linkedinSyncOutput } from "./schema";
import { LinkedInScrapeCache } from "./repository";
import { syncLinkedIn } from "./service";

export const linkedinRouter = router({
  sync: protectedProcedure
    .input(linkedinSyncInput)
    .output(linkedinSyncOutput)
    .mutation(async ({ input, ctx }) => {
      if (!ctx.env.APIFY_TOKEN) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Apify integration not configured",
        });
      }

      const apify = createApify({ token: ctx.env.APIFY_TOKEN });
      const cache = new LinkedInScrapeCache(ctx.kv);
      const resumeRepo = new ResumeRepository(ctx.db);

      return syncLinkedIn(input.url, {
        apify,
        cache,
        resumeRepo,
        userId: ctx.user.id,
      });
    }),
});
