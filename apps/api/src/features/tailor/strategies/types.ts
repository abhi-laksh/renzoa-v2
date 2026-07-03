import type { ResumeJson } from "../../resume/schema";
import type { JobRow } from "../../../db/schema";

export type TailorStrategyName = "ats-keyword" | "narrative" | "concise";

export interface TailorStrategy {
  name: TailorStrategyName;
  buildPrompt(resume: ResumeJson, job: JobRow): string;
}
