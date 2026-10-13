import { TRPCError } from "@trpc/server";
import type { TailorStrategy } from "../schema";
import type { TailorResumeStrategy } from "./types";
import { atsKeywordStrategy } from "./ats-keyword";
import { narrativeStrategy } from "./narrative";
import { conciseStrategy } from "./concise";

export type { TailorResumeStrategy } from "./types";

export const strategies: Record<TailorStrategy, TailorResumeStrategy> = {
  "ats-keyword": atsKeywordStrategy,
  narrative: narrativeStrategy,
  concise: conciseStrategy,
};

export function pickStrategy(strategy: TailorStrategy): TailorResumeStrategy {
  const s = strategies[strategy];
  if (!s) {
    throw new TRPCError({ code: "BAD_REQUEST", message: `Unknown strategy: ${strategy}` });
  }
  return s;
}
