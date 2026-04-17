import type Anthropic from "@anthropic-ai/sdk";
import { generateStructuredOutput } from "../llm/client";
import { llmParsedResumeSchema } from "../../resume/resume.schema";
import type { LlmParsedResume } from "../../resume/resume.dto";

const SYSTEM_PROMPT = `You are a professional resume parser. Your task is to extract structured information from raw resume text and organize it into typed sections.

RULES:
- Only use information that is explicitly present in the input text. Do not fabricate or infer information.
- Extract all sections present in the resume. Omit sections that have no data.
- Dates should be in YYYY-MM format when possible (e.g., "2022-01"). Use null if not determinable.
- The "current" field for experience items should be true only if the role is clearly marked as current/present.

OUTPUT FORMAT:
Return a valid JSON object with this exact structure:
{
  "sections": [
    {
      "type": "<section type>",
      "order": <integer starting from 0>,
      "data": { <section-specific fields> }
    }
  ]
}

Valid section types and their data schemas:

personal_info: { fullName, email, phone, location, linkedinUrl, portfolioUrl }
summary: { text }
experience: { items: [{ company, title, location, startDate, endDate, current, bullets }] }
education: { items: [{ institution, degree, field, startDate, endDate, gpa }] }
skills: { categories: [{ name, items: string[] }] }
projects: { items: [{ name, description, url, technologies, bullets }] }
certifications: { items: [{ name, issuer, date, url }] }
languages: { items: [{ language, proficiency }] }
awards: { items: [{ title, issuer, date, description }] }

Return ONLY the JSON object. No markdown, no explanation.`;

function extractJson(text: string): string {
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch?.[1]) {
    return fenceMatch[1].trim();
  }

  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1) {
    return text.slice(firstBrace, lastBrace + 1);
  }

  return text.trim();
}

export async function structureResumeText(
  client: Anthropic,
  rawText: string,
): Promise<LlmParsedResume> {
  const userPrompt = `Parse the following resume text into structured sections:\n\n${rawText}`;

  const attempt = async (): Promise<LlmParsedResume> => {
    const output = await generateStructuredOutput(client, SYSTEM_PROMPT, userPrompt);
    const json = extractJson(output);
    return llmParsedResumeSchema.parse(JSON.parse(json));
  };

  try {
    return await attempt();
  } catch {
    // One retry with stricter instruction
    const strictPrompt = `${userPrompt}\n\nIMPORTANT: Return ONLY a valid JSON object. No markdown fences, no explanation, just the raw JSON.`;
    const output = await generateStructuredOutput(client, SYSTEM_PROMPT, strictPrompt);
    const json = extractJson(output);
    return llmParsedResumeSchema.parse(JSON.parse(json));
  }
}
