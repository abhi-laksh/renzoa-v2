import { TRPCError } from "@trpc/server";
import type { TailorStrategyName } from "../schema";
import type { TailorStrategyImpl } from "./types";
import { atsKeywordStrategy } from "./ats-keyword";
import { narrativeStrategy } from "./narrative";
import { conciseStrategy } from "./concise";

export type { TailorStrategyImpl } from "./types";

export const tailorStrategyRegistry: Record<TailorStrategyName, TailorStrategyImpl> = {
  "ats-keyword": atsKeywordStrategy,
  narrative: narrativeStrategy,
  concise: conciseStrategy,
};

export function selectTailorStrategy(name: TailorStrategyName): TailorStrategyImpl {
  const strategy = tailorStrategyRegistry[name];
  if (!strategy) {
    throw new TRPCError({ code: "BAD_REQUEST", message: `Unknown tailor strategy: ${name}` });
  }
  return strategy;
}
