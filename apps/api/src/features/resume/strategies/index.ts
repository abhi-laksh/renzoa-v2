import { TRPCError } from "@trpc/server";
import type { TailorStrategy, TailorStrategyKey } from "./types";
import { atsKeywordStrategy } from "./ats-keyword";
import { narrativeStrategy } from "./narrative";
import { conciseStrategy } from "./concise";

export type { TailorStrategy, TailorStrategyKey, TailorEdit } from "./types";
export { TAILOR_STRATEGIES, tailorEditsSchema } from "./types";

export const strategies: Record<TailorStrategyKey, TailorStrategy> = {
  "ats-keyword": atsKeywordStrategy,
  narrative: narrativeStrategy,
  concise: conciseStrategy,
};

export function pickStrategy(key: string): TailorStrategy {
  const s = (strategies as Record<string, TailorStrategy>)[key];
  if (!s) {
    throw new TRPCError({ code: "BAD_REQUEST", message: `Unknown tailor strategy: ${key}` });
  }
  return s;
}
