import { TRPCError } from "@trpc/server";
import type { TailorStrategyKey, TailorStrategy } from "./types";
import { atsKeywordStrategy } from "./ats-keyword";
import { narrativeStrategy } from "./narrative";
import { conciseStrategy } from "./concise";

export type { TailorStrategy, TailorStrategyKey } from "./types";

export const TAILOR_STRATEGY_KEYS = ["ats-keyword", "narrative", "concise"] as const;

export const strategies: Record<TailorStrategyKey, TailorStrategy> = {
  "ats-keyword": atsKeywordStrategy,
  narrative: narrativeStrategy,
  concise: conciseStrategy,
};

export function pickTailorStrategy(key: TailorStrategyKey): TailorStrategy {
  const s = strategies[key];
  if (!s) {
    throw new TRPCError({ code: "BAD_REQUEST", message: `Unknown tailor strategy: ${key}` });
  }
  return s;
}
