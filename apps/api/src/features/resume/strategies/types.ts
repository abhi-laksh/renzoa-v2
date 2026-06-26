import { z } from "zod";
import type { JobRow } from "../../../db/schema";
import { workEntrySchema, type ResumeJson, type TailorStrategyKey } from "../schema";

export const tailorEditSchema = z.discriminatedUnion("op", [
  z.object({ op: z.literal("rewriteSummary"), value: z.string() }),
  z.object({ op: z.literal("replaceWork"), index: z.number().int().nonnegative(), value: workEntrySchema.partial() }),
  z.object({ op: z.literal("addSkill"), skill: z.string() }),
]);

export type TailorEdit = z.infer<typeof tailorEditSchema>;

export const tailorEditsEnvelope = z.object({
  edits: z.array(tailorEditSchema),
});

export interface TailorStrategy {
  name: TailorStrategyKey;
  buildPrompt(resume: ResumeJson, jd: JobRow): string;
}
