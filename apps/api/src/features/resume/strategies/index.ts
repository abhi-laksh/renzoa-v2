import { TRPCError } from "@trpc/server";
import type { TailorResumeStrategy } from "./types";
import { atsKeywordStrategy } from "./ats-keyword";
import { narrativeStrategy } from "./narrative";
import { conciseStrategy } from "./concise";

export type { TailorResumeStrategy } from "./types";

export const TAILOR_STRATEGIES = ["ats-keyword", "narrative", "concise"] as const;
export type TailorStrategyKey = (typeof TAILOR_STRATEGIES)[number];

export const strategies: Record<TailorStrategyKey, TailorResumeStrategy> = {
  "ats-keyword": atsKeywordStrategy,
  narrative: narrativeStrategy,
  concise: conciseStrategy,
};

export function pickTailorStrategy(key: TailorStrategyKey): TailorResumeStrategy {
  const s = strategies[key];
  if (!s) {
    throw new TRPCError({ code: "BAD_REQUEST", message: `Unknown tailor strategy: ${key}` });
  }
  return s;
}
