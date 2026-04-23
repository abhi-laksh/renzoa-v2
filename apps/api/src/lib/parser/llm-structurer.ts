import { llmStructuredResumeSchema, type LlmStructuredResume } from "../../resume/resume.schema";

const SYSTEM_PROMPT = `You are a professional resume parser. Your task is to extract structured information from raw resume text and return it as valid JSON.

RULES:
- Only use information explicitly present in the provided text. Do not fabricate, infer, or add any data.
- If a section is not present in the resume, omit it from the output entirely.
- Preserve the exact wording from the resume for bullets and descriptions.
- Dates should be in YYYY-MM format where possible (e.g., "2022-01"). Use partial dates if only year is given (e.g., "2022").
- For skills, group them into logical categories based on what appears in the resume.

OUTPUT FORMAT:
Return ONLY a valid JSON object. Do not include any prose, explanation, or markdown code blocks.
The JSON must match this structure (all fields optional, include only what is present):

{
  "personal_info": {
    "fullName": string,
    "email": string,
    "phone": string,
    "location": string,
    "linkedinUrl": string,
    "portfolioUrl": string
  },
  "summary": {
    "text": string
  },
  "experience": {
    "items": [{
      "company": string,
      "title": string,
      "location": string,
      "startDate": string,
      "endDate": string | null,
      "current": boolean,
      "bullets": string[]
    }]
  },
  "education": {
    "items": [{
      "institution": string,
      "degree": string,
      "field": string,
      "startDate": string,
      "endDate": string,
      "gpa": string
    }]
  },
  "skills": {
    "categories": [{ "name": string, "items": string[] }]
  },
  "projects": {
    "items": [{
      "name": string,
      "description": string,
      "url": string,
      "technologies": string[],
      "bullets": string[]
    }]
  },
  "certifications": {
    "items": [{ "name": string, "issuer": string, "date": string, "url": string | null }]
  },
  "languages": {
    "items": [{ "language": string, "proficiency": string }]
  },
  "awards": {
    "items": [{ "title": string, "issuer": string, "date": string, "description": string }]
  }
}`;

interface AnthropicEnv {
  ANTHROPIC_API_KEY: string;
}

export async function structureResumeWithLlm(
  rawText: string,
  env: AnthropicEnv,
): Promise<LlmStructuredResume> {
  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });

  async function callLlm(attempt: number): Promise<string> {
    const systemPrompt =
      attempt > 1
        ? `${SYSTEM_PROMPT}\n\nIMPORTANT: Return ONLY valid JSON. No markdown, no prose, no code blocks. Just the raw JSON object.`
        : SYSTEM_PROMPT;

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      temperature: 0,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: `Parse this resume into structured JSON:\n\n${rawText}`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      throw new Error("Unexpected LLM response type");
    }

    return content.text.trim();
  }

  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= 2; attempt++) {
    if (attempt > 1) {
      await new Promise((resolve) => setTimeout(resolve, 2000 * (attempt - 1)));
    }

    try {
      const rawJson = await callLlm(attempt);
      const jsonText = rawJson.replace(/^```json\n?/, "").replace(/\n?```$/, "");
      const parsed = JSON.parse(jsonText) as unknown;
      const result = llmStructuredResumeSchema.safeParse(parsed);

      if (!result.success) {
        lastError = new Error(`LLM output validation failed: ${result.error.message}`);
        continue;
      }

      return result.data;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
    }
  }

  throw lastError ?? new Error("LLM structuring failed after retries");
}
