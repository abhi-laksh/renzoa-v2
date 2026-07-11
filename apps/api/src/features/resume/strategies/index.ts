import { TRPCError } from "@trpc/server";
import type { StrategyKey, TailorStrategy } from "./types";
import { atsKeywordStrategy } from "./ats-keyword";
import { narrativeStrategy } from "./narrative";
import { conciseStrategy } from "./concise";

export type { TailorStrategy, StrategyKey } from "./types";
export { frameInputs } from "./frame";

export const STRATEGY_KEYS = ["ats-keyword", "narrative", "concise"] as const;

export const strategies: Record<StrategyKey, TailorStrategy> = {
  "ats-keyword": atsKeywordStrategy,
  narrative: narrativeStrategy,
  concise: conciseStrategy,
};

export function pickStrategy(key: StrategyKey): TailorStrategy {
  const s = strategies[key];
  if (!s) {
    throw new TRPCError({ code: "BAD_REQUEST", message: `Unknown tailor strategy: ${key}` });
  }
  return s;
}
