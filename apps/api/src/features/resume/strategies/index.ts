import { TRPCError } from "@trpc/server";
import { TAILOR_STRATEGIES, type TailorStrategy, type TailorStrategyKey } from "./types";
import { atsKeywordStrategy } from "./ats-keyword";
import { narrativeStrategy } from "./narrative";
import { conciseStrategy } from "./concise";

export type { TailorStrategy, TailorStrategyKey } from "./types";
export { TAILOR_STRATEGIES } from "./types";

export const strategies: Record<TailorStrategyKey, TailorStrategy> = {
  "ats-keyword": atsKeywordStrategy,
  narrative: narrativeStrategy,
  concise: conciseStrategy,
};

export function pickStrategy(key: TailorStrategyKey): TailorStrategy {
  const s = strategies[key];
  if (!s) {
    throw new TRPCError({ code: "BAD_REQUEST", message: `Unknown tailor strategy: ${key}` });
  }
  return s;
}
