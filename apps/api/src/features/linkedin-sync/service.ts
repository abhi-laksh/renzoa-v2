import { TRPCError } from "@trpc/server";
import { ApifyError, apifyErrorToTRPC, type ApifyAdapter } from "../../adapters/apify";
import { ResumeBuilder } from "../resume/builder";
import type { ResumeRepository } from "../resume/repository";
import { normaliseLinkedinIntoBuilder } from "./normalise";
import {
  LinkedInScrapeCache,
  syntheticUploadIdFromHash,
  urlHash,
} from "./repository";

export interface SyncDeps {
  apify: ApifyAdapter;
  cache: LinkedInScrapeCache;
  resumeRepo: ResumeRepository;
  userId: string;
}

export interface SyncResult {
  resumeId: string;
  cached: boolean;
}

export async function syncLinkedIn(url: string, deps: SyncDeps): Promise<SyncResult> {
  const hash = await urlHash(url);

  let cached = true;
  let raw = await deps.cache.get(hash);

  if (raw === null) {
    cached = false;
    try {
      raw = await deps.apify.getProfile(url);
    } catch (err) {
      const trpcErr = apifyErrorToTRPC(err);
      if (trpcErr) throw trpcErr;
      throw err;
    }
    await deps.cache.put(hash, raw);
  }

  const builder = new ResumeBuilder();
  try {
    normaliseLinkedinIntoBuilder(raw, builder);
  } catch (err) {
    if (!cached) await deps.cache.invalidate(hash);
    if (err instanceof Error) {
      if (err.message.startsWith("EMPTY_PROFILE")) {
        throw new TRPCError({
          code: "UNPROCESSABLE_CONTENT",
          message: "EMPTY_PROFILE: profile returned no usable data",
        });
      }
      if (err.message.startsWith("INVALID_NAME")) {
        throw new TRPCError({
          code: "UNPROCESSABLE_CONTENT",
          message: err.message,
        });
      }
    }
    throw err;
  }

  let resumeJson;
  try {
    resumeJson = builder.hadRejections() ? builder.buildPartial() : builder.build();
  } catch (err) {
    if (!cached) await deps.cache.invalidate(hash);
    throw new TRPCError({
      code: "UNPROCESSABLE_CONTENT",
      message: "Resume schema validation failed",
      cause: err instanceof Error ? err : undefined,
    });
  }

  const uploadId = syntheticUploadIdFromHash(hash, deps.userId);
  const row = await deps.resumeRepo.upsert(deps.userId, uploadId, resumeJson);

  return { resumeId: row.id, cached };
}

export { ApifyError };
