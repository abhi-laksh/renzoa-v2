import { TRPCError } from "@trpc/server";
import { TAILOR_STRATEGIES, type TailorStrategyKey, type TailorStrategy } from "./types";
import { atsKeywordStrategy } from "./ats-keyword";
import { narrativeStrategy } from "./narrative";
import { conciseStrategy } from "./concise";

export type { TailorStrategy, TailorStrategyKey } from "./types";
export { TAILOR_STRATEGIES } from "./types";

export const strategyRegistry: Record<TailorStrategyKey, TailorStrategy> = {
  "ats-keyword": atsKeywordStrategy,
  narrative: narrativeStrategy,
  concise: conciseStrategy,
};

export function pickTailorStrategy(key: TailorStrategyKey): TailorStrategy {
  const s = strategyRegistry[key];
  if (!s) {
    throw new TRPCError({ code: "BAD_REQUEST", message: `Unknown strategy: ${key}` });
  }
  return s;
}
