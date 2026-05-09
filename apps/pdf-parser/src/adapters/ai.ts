import { generateObject } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { ResumeJsonSchema, type ResumeJson } from "../schema/resume";

export interface AiAdapter {
  structureResume(text: string): Promise<ResumeJson>;
}

export function createAiAdapter(apiKey: string, model: string): AiAdapter {
  const openai = createOpenAI({ apiKey });

  return {
    async structureResume(text) {
      const { object } = await generateObject({
        model: openai(model),
        schema: ResumeJsonSchema,
        prompt: [
          "Extract structured resume data from the text below.",
          "Use YYYY-MM format for all dates. Omit fields that are not present.",
          "For work experience, capture every position listed.",
          "For skills, group related technologies under a single name.",
          "",
          "Resume text:",
          text,
        ].join("\n"),
      });
      return object;
    },
  };
}
