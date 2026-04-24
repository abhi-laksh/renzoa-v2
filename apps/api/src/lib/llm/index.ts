import Anthropic from "@anthropic-ai/sdk";
import type { z } from "zod";

export interface LlmClient {
  generateStructuredOutput<T>(options: {
    systemPrompt: string;
    userPrompt: string;
    schema: z.ZodType<T>;
    temperature?: number;
  }): Promise<T>;
}

const DEFAULT_MODEL = "claude-sonnet-4-6";
const MAX_TOKENS = 4096;

export function createLlmClient(apiKey: string): LlmClient {
  const client = new Anthropic({ apiKey });

  return {
    async generateStructuredOutput({ systemPrompt, userPrompt, schema, temperature = 0 }) {
      const message = await client.messages.create({
        model: DEFAULT_MODEL,
        max_tokens: MAX_TOKENS,
        temperature,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      });

      const textBlock = message.content.find((b) => b.type === "text");
      if (!textBlock || textBlock.type !== "text") {
        throw new Error("LLM returned no text content");
      }

      const raw = textBlock.text.trim();
      const jsonMatch = raw.match(/```json\s*([\s\S]*?)\s*```/) ?? raw.match(/(\{[\s\S]*\})/);
      const jsonText = jsonMatch ? jsonMatch[1] : raw;

      const parsed = JSON.parse(jsonText);
      return schema.parse(parsed);
    },
  };
}
