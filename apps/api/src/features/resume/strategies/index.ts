import { TRPCError } from "@trpc/server";
import type { TailorStrategyDef, TailorStrategyKey } from "./types";
import { atsKeywordStrategy } from "./ats-keyword";
import { narrativeStrategy } from "./narrative";
import { conciseStrategy } from "./concise";

export const TAILOR_STRATEGIES = ["ats-keyword", "narrative", "concise"] as const;
export type TailorStrategy = TailorStrategyKey;

export type { TailorStrategyDef, TailorStrategyKey } from "./types";

const registry: Record<TailorStrategyKey, TailorStrategyDef> = {
  "ats-keyword": atsKeywordStrategy,
  narrative: narrativeStrategy,
  concise: conciseStrategy,
};

export function pickTailorStrategy(key: TailorStrategyKey): TailorStrategyDef {
  const s = registry[key];
  if (!s) {
    throw new TRPCError({ code: "BAD_REQUEST", message: `Unknown tailor strategy: ${key}` });
  }
  return s;
}
