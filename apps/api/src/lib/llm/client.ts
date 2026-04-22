import Anthropic from "@anthropic-ai/sdk";
import type { z } from "zod";

const MODEL = "claude-sonnet-4-6";
const MAX_RETRIES = 3;

export interface LlmClient {
  generateStructuredOutput<T>(opts: {
    systemPrompt: string;
    userPrompt: string;
    schema: z.ZodType<T>;
    temperature?: number;
  }): Promise<T>;
}

export function createLlmClient(apiKey: string): LlmClient {
  const anthropic = new Anthropic({ apiKey });

  return {
    async generateStructuredOutput({ systemPrompt, userPrompt, schema, temperature = 0 }) {
      let lastError: unknown;

      for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
        if (attempt > 0) {
          await new Promise((r) => setTimeout(r, 1000 * 2 ** (attempt - 1)));
        }

        try {
          const message = await anthropic.messages.create({
            model: MODEL,
            max_tokens: 4096,
            temperature,
            system:
              attempt === 0
                ? systemPrompt
                : `${systemPrompt}\n\nCRITICAL: Return ONLY valid JSON. No prose, no markdown code blocks, no explanation. Just the raw JSON object.`,
            messages: [{ role: "user", content: userPrompt }],
          });

          const textBlock = message.content.find((b) => b.type === "text");
          if (!textBlock || textBlock.type !== "text") {
            throw new Error("LLM returned no text content");
          }

          const raw = textBlock.text.trim();
          const jsonStr = extractJson(raw);
          const parsed = JSON.parse(jsonStr);
          const result = schema.safeParse(parsed);

          if (!result.success) {
            lastError = new Error(`Schema validation failed: ${result.error.message}`);
            continue;
          }

          return result.data;
        } catch (err) {
          if (err instanceof Anthropic.APIError && err.status >= 400 && err.status < 500) {
            throw err;
          }
          lastError = err;
        }
      }

      throw lastError ?? new Error("LLM call failed after retries");
    },
  };
}

function extractJson(text: string): string {
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) {
    return fenceMatch[1].trim();
  }

  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    return text.slice(start, end + 1);
  }

  return text;
}
