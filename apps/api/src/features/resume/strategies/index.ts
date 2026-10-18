import type { ResumeJson } from "../schema";

export interface JobInput {
  title: string;
  company: string | null;
  description: string;
}

export interface TailorStrategy {
  name: string;
  buildPrompt(resume: ResumeJson, job: JobInput): string;
}

import { atsKeywordStrategy } from "./ats-keyword";
import { narrativeStrategy } from "./narrative";
import { conciseStrategy } from "./concise";

export const TAILOR_STRATEGIES: Record<string, TailorStrategy> = {
  "ats-keyword": atsKeywordStrategy,
  narrative: narrativeStrategy,
  concise: conciseStrategy,
};

export const TAILOR_STRATEGY_NAMES = Object.keys(TAILOR_STRATEGIES) as [string, ...string[]];
