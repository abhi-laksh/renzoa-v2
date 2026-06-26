import { TRPCError } from "@trpc/server";
import type { TailorStrategyKey } from "../schema";
import type { TailorStrategy } from "./types";
import { atsKeywordStrategy } from "./ats-keyword";
import { narrativeStrategy } from "./narrative";
import { conciseStrategy } from "./concise";

export type { TailorStrategy } from "./types";
export { frameInputs } from "./frame";

export const strategies: Record<TailorStrategyKey, TailorStrategy> = {
  "ats-keyword": atsKeywordStrategy,
  narrative: narrativeStrategy,
  concise: conciseStrategy,
};

export function pickStrategy(strategy: TailorStrategyKey): TailorStrategy {
  const s = strategies[strategy];
  if (!s) {
    throw new TRPCError({ code: "BAD_REQUEST", message: `Unknown strategy: ${strategy}` });
  }
  return s;
}
