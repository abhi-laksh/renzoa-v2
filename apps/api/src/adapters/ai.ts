import { generateObject } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { z, type ZodTypeAny } from "zod";

export interface AiAdapterOpts {
  apiKey: string;
  model?: string;
}

export interface QaPromptInput {
  resume: unknown;
  job: { title: string; company: string | null; description: string };
  count: number;
  strategy: string;
  systemPrompt: string;
}

export interface TopicsPromptInput {
  resume: unknown;
  job: { title: string; company: string | null; description: string };
  cap: number;
  strategy: string;
  systemPrompt: string;
}

export interface AiAdapter {
  generateQaItems<T extends ZodTypeAny>(
    schema: T,
    input: QaPromptInput,
  ): Promise<z.infer<T>>;
  extractTopics<T extends ZodTypeAny>(
    schema: T,
    input: TopicsPromptInput,
  ): Promise<z.infer<T>>;
}

const STRICT_SUFFIX =
  "\n\nIMPORTANT: respond ONLY with the JSON object matching the schema. No markdown, no commentary.";

function buildQaPrompt(input: QaPromptInput, strict: boolean): string {
  return [
    input.systemPrompt,
    `Strategy: ${input.strategy}`,
    `Generate exactly ${input.count} interview question/answer pairs.`,
    `Resume JSON: ${JSON.stringify(input.resume)}`,
    `Job: ${input.job.title}${input.job.company ? " @ " + input.job.company : ""}`,
    `JD: ${input.job.description}`,
    strict ? STRICT_SUFFIX : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

function buildTopicsPrompt(input: TopicsPromptInput, strict: boolean): string {
  return [
    input.systemPrompt,
    `Strategy: ${input.strategy}`,
    `Extract up to ${input.cap} concept/topic strings.`,
    `Resume JSON: ${JSON.stringify(input.resume)}`,
    `Job: ${input.job.title}${input.job.company ? " @ " + input.job.company : ""}`,
    `JD: ${input.job.description}`,
    strict ? STRICT_SUFFIX : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function createAiAdapter(opts: AiAdapterOpts): AiAdapter {
  const provider = createOpenAI({ apiKey: opts.apiKey });
  const model = provider(opts.model ?? "gpt-4o-mini");

  async function call<T extends ZodTypeAny>(
    schema: T,
    prompt: (strict: boolean) => string,
  ): Promise<z.infer<T>> {
    try {
      const { object } = await generateObject({ model, schema, prompt: prompt(false) });
      return object;
    } catch {
      const { object } = await generateObject({ model, schema, prompt: prompt(true) });
      return object;
    }
  }

  return {
    generateQaItems: (schema, input) => call(schema, (strict) => buildQaPrompt(input, strict)),
    extractTopics: (schema, input) => call(schema, (strict) => buildTopicsPrompt(input, strict)),
  };
}
