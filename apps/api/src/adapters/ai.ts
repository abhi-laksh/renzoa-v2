import { generateObject } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { z, type ZodTypeAny } from "zod";

export interface AiAdapterOpts {
  apiKey?: string;
  model?: string;
  ENV?: string;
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

export interface GenerateCoverLetterInput {
  prompt: string;
  maxOutputChars?: number;
}

export interface GenerateCoverLetterOutput {
  body: string;
}

export interface TailorResumeInput {
  resume: unknown;
  job: { title: string; company: string | null; description: string };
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
  generateCoverLetter(input: GenerateCoverLetterInput): Promise<GenerateCoverLetterOutput>;
  tailorResume<T extends ZodTypeAny>(schema: T, input: TailorResumeInput): Promise<z.infer<T>>;
}

export const DEFAULT_MAX_OUTPUT_CHARS = 8000;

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

function buildTailorResumePrompt(input: TailorResumeInput, strict: boolean): string {
  return [
    input.systemPrompt,
    `Strategy: ${input.strategy}`,
    `Current Resume JSON: ${JSON.stringify(input.resume)}`,
    `Target Job: ${input.job.title}${input.job.company ? " @ " + input.job.company : ""}`,
    `Job Description: ${input.job.description}`,
    "Return a complete tailored Resume JSON matching the schema. Preserve all sections; rewrite to align with the JD.",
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

function stubCoverLetter(maxOutputChars: number): string {
  return [
    "Dear Hiring Team,",
    "",
    "I am writing to express my interest in the role. My background aligns with the requirements described.",
    "",
    "Thank you for your consideration.",
    "",
    "Sincerely,",
    "[Candidate]",
  ]
    .join("\n")
    .slice(0, maxOutputChars);
}

export function createAiAdapter(opts: AiAdapterOpts): AiAdapter {
  const hasKey = Boolean(opts.apiKey);
  const provider = hasKey ? createOpenAI({ apiKey: opts.apiKey! }) : null;
  const model = provider ? provider(opts.model ?? "gpt-4o-mini") : null;

  async function call<T extends ZodTypeAny>(
    schema: T,
    prompt: (strict: boolean) => string,
  ): Promise<z.infer<T>> {
    if (!model) {
      throw new Error("OPENAI_API_KEY not configured");
    }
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
    tailorResume: (schema, input) => call(schema, (strict) => buildTailorResumePrompt(input, strict)),
    async generateCoverLetter({ maxOutputChars = DEFAULT_MAX_OUTPUT_CHARS }) {
      if (opts.ENV === "prod" && !hasKey) {
        throw new Error("AI adapter not configured for prod — wire real provider before deploy");
      }
      return { body: stubCoverLetter(maxOutputChars) };
    },
  };
}
