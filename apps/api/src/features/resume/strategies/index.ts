import { TRPCError } from "@trpc/server";
import type { TailorStrategy } from "../schema";
import type { ResumeTailorStrategy } from "./types";
import { atsKeywordStrategy } from "./ats-keyword";
import { narrativeStrategy } from "./narrative";
import { conciseStrategy } from "./concise";

export type { ResumeTailorStrategy } from "./types";

export const strategies: Record<TailorStrategy, ResumeTailorStrategy> = {
  "ats-keyword": atsKeywordStrategy,
  narrative: narrativeStrategy,
  concise: conciseStrategy,
};

export function pickTailorStrategy(name: TailorStrategy): ResumeTailorStrategy {
  const s = strategies[name];
  if (!s) {
    throw new TRPCError({ code: "BAD_REQUEST", message: `Unknown strategy: ${name}` });
  }
  return s;
}
