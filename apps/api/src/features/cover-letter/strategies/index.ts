import { TRPCError } from "@trpc/server";
import type { Tone } from "../schema";
import type { CoverLetterStrategy } from "./types";
import { professionalStrategy } from "./professional";
import { enthusiasticStrategy } from "./enthusiastic";
import { conciseStrategy } from "./concise";

export type { CoverLetterStrategy } from "./types";
export { frameInputs } from "./frame";

export const strategies: Record<Tone, CoverLetterStrategy> = {
  professional: professionalStrategy,
  enthusiastic: enthusiasticStrategy,
  concise: conciseStrategy,
};

export function pickStrategy(tone: Tone): CoverLetterStrategy {
  const s = strategies[tone];
  if (!s) {
    throw new TRPCError({ code: "BAD_REQUEST", message: `Unknown tone: ${tone}` });
  }
  return s;
}
