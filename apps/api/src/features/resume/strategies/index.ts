import type { TailorStrategyKey } from "../schema";
import type { TailorStrategyImpl } from "./types";
import { atsKeywordStrategy } from "./ats-keyword";
import { narrativeStrategy } from "./narrative";
import { conciseStrategy } from "./concise";

export type { TailorStrategyImpl } from "./types";

export const tailorStrategyRegistry: Record<TailorStrategyKey, TailorStrategyImpl> = {
  "ats-keyword": atsKeywordStrategy,
  narrative: narrativeStrategy,
  concise: conciseStrategy,
};

export function selectTailorStrategy(name: TailorStrategyKey): TailorStrategyImpl {
  return tailorStrategyRegistry[name];
}
