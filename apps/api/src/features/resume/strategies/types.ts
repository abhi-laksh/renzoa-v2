import { z } from "zod";
import type { JobRow } from "../../../db/schema";
import { TAILOR_STRATEGIES, type ResumeJson } from "../schema";

export type TailorStrategyKey = (typeof TAILOR_STRATEGIES)[number];

export const tailorEditSchema = z.discriminatedUnion("op", [
  z.object({ op: z.literal("rewriteSummary"), value: z.string() }),
  z.object({
    op: z.literal("replaceWork"),
    index: z.number().int(),
    value: z.object({
      company: z.string().optional(),
      title: z.string().optional(),
      location: z.string().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      description: z.string().optional(),
    }),
  }),
  z.object({ op: z.literal("addSkill"), value: z.string() }),
]);
export type TailorEdit = z.infer<typeof tailorEditSchema>;

export const tailorEditsSchema = z.object({ edits: z.array(tailorEditSchema).max(50) });

export interface TailorStrategy {
  name: TailorStrategyKey;
  buildPrompt(resume: ResumeJson, jd: JobRow): string;
}

export { TAILOR_STRATEGIES };
