import { TRPCError } from "@trpc/server";
import type { TailorStrategy, TailorStrategyName } from "./types";
import { atsKeywordStrategy } from "./ats-keyword";
import { narrativeStrategy } from "./narrative";
import { conciseStrategy } from "./concise";

export type { TailorStrategy, TailorStrategyName } from "./types";

export const TAILOR_STRATEGIES = ["ats-keyword", "narrative", "concise"] as const;

const registry: Record<TailorStrategyName, TailorStrategy> = {
  "ats-keyword": atsKeywordStrategy,
  narrative: narrativeStrategy,
  concise: conciseStrategy,
};

export function pickTailorStrategy(name: TailorStrategyName): TailorStrategy {
  const s = registry[name];
  if (!s) {
    throw new TRPCError({ code: "BAD_REQUEST", message: `Unknown tailor strategy: ${name}` });
  }
  return s;
}
