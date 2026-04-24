import type { AppEnv } from "../../common/types";
import { RESUME_LIMITS } from "../../common/constants";
import {
  resumeLlmOutputSchema,
  SECTION_TYPES,
  validateSectionData,
  type SectionType,
} from "../../resume/resume.schema";

export class LlmStructureError extends Error {
  constructor(message = "Failed to structure resume via LLM.") {
    super(message);
    this.name = "LlmStructureError";
  }
}

export class LlmTransientError extends Error {
  constructor(message = "LLM transient failure.") {
    super(message);
    this.name = "LlmTransientError";
  }
}

export interface StructuredSection {
  type: SectionType;
  data: unknown;
}

export interface StructureResult {
  sections: StructuredSection[];
}

const MODEL_ID = "claude-haiku-4-5";
const TOOL_NAME = "emit_resume";

function buildToolInputSchema() {
  return {
    type: "object",
    properties: {
      sections: {
        type: "array",
        items: {
          type: "object",
          properties: {
            type: { type: "string", enum: [...SECTION_TYPES] },
            data: { type: "object" },
          },
          required: ["type", "data"],
        },
      },
    },
    required: ["sections"],
  } as const;
}

function buildSystemPrompt(strict: boolean) {
  const base = `You convert resume text into structured JSON.
Respond ONLY via the ${TOOL_NAME} tool.
Use exactly these section type values: ${SECTION_TYPES.join(", ")}.
Preserve order of sections as they appear in the resume.
Omit sections that are not present — do not fabricate content.`;

  if (!strict) return base;

  return `${base}
STRICT MODE: Your previous response failed schema validation. Be extra careful:
- Every section MUST have "type" (one of the listed values) and "data" (object).
- experience/education/projects/certifications/languages/awards each use { "items": [...] } with the documented item fields.
- personal_info uses single keys like fullName, email, phone.
- summary uses { "text": "..." }.
- skills uses { "categories": [{ "name": "...", "items": ["..."] }] }.
- Do not invent fields. Use null for unknown optional values.`;
}

async function callAnthropic(
  apiKey: string,
  text: string,
  strict: boolean,
): Promise<unknown> {
  const mod = (await import("@anthropic-ai/sdk")) as unknown as {
    default: new (opts: { apiKey: string }) => {
      messages: {
        create: (req: unknown) => Promise<{
          content: Array<
            | { type: "tool_use"; name: string; input: unknown }
            | { type: "text"; text: string }
          >;
        }>;
      };
    };
  };
  const Anthropic = mod.default;
  const client = new Anthropic({ apiKey });

  const response = await client.messages.create({
    model: MODEL_ID,
    max_tokens: 4096,
    system: buildSystemPrompt(strict),
    tools: [
      {
        name: TOOL_NAME,
        description: "Emit the structured resume.",
        input_schema: buildToolInputSchema(),
      },
    ],
    tool_choice: { type: "tool", name: TOOL_NAME },
    messages: [
      {
        role: "user",
        content: `Structure the following resume text into typed sections:\n\n${text}`,
      },
    ],
  });

  const toolBlock = response.content.find(
    (b): b is { type: "tool_use"; name: string; input: unknown } =>
      b.type === "tool_use" && b.name === TOOL_NAME,
  );

  if (!toolBlock) {
    throw new LlmStructureError("LLM did not return tool output.");
  }

  return toolBlock.input;
}

function validate(raw: unknown): StructureResult {
  const outer = resumeLlmOutputSchema.parse(raw);
  const sections: StructuredSection[] = outer.sections.map((s) => {
    const data = validateSectionData(s.type, s.data);
    return { type: s.type, data };
  });
  return { sections };
}

function truncate(text: string): string {
  if (text.length <= RESUME_LIMITS.llmMaxInputChars) return text;
  console.warn(
    JSON.stringify({
      event: "llm_input_truncated",
      originalLength: text.length,
      cap: RESUME_LIMITS.llmMaxInputChars,
    }),
  );
  return text.slice(0, RESUME_LIMITS.llmMaxInputChars);
}

function isTransient(err: unknown) {
  if (!err || typeof err !== "object") return false;
  const status = (err as { status?: number; statusCode?: number }).status ??
    (err as { statusCode?: number }).statusCode;
  if (typeof status === "number" && status >= 500) return true;
  const name = (err as { name?: string }).name ?? "";
  if (name === "APIConnectionError" || name === "APITimeoutError") return true;
  return false;
}

export async function structureResume(
  text: string,
  env: Pick<AppEnv["Bindings"], "ANTHROPIC_API_KEY">,
): Promise<StructureResult> {
  const input = truncate(text);
  const apiKey = env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    throw new LlmStructureError("ANTHROPIC_API_KEY is not configured.");
  }

  let raw: unknown;
  try {
    raw = await callAnthropic(apiKey, input, false);
  } catch (err) {
    if (isTransient(err)) {
      throw new LlmTransientError(
        err instanceof Error ? err.message : "Transient LLM error.",
      );
    }
    throw new LlmStructureError(
      err instanceof Error ? err.message : "LLM call failed.",
    );
  }

  try {
    return validate(raw);
  } catch (firstErr) {
    console.warn(
      JSON.stringify({
        event: "llm_validation_failed_retrying",
        error: firstErr instanceof Error ? firstErr.message : String(firstErr),
      }),
    );
  }

  let retryRaw: unknown;
  try {
    retryRaw = await callAnthropic(apiKey, input, true);
  } catch (err) {
    if (isTransient(err)) {
      throw new LlmTransientError(
        err instanceof Error ? err.message : "Transient LLM error on retry.",
      );
    }
    throw new LlmStructureError(
      err instanceof Error ? err.message : "LLM retry failed.",
    );
  }

  try {
    return validate(retryRaw);
  } catch (secondErr) {
    throw new LlmStructureError(
      secondErr instanceof Error
        ? `validation failed: ${secondErr.message}`
        : "validation failed after retry",
    );
  }
}
