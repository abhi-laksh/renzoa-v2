import { createAnthropic } from "@ai-sdk/anthropic";
import { generateText } from "ai";
import { z } from "zod";
import {
  type SectionType,
  awardsSchema,
  certificationsSchema,
  educationSchema,
  experienceSchema,
  languagesSchema,
  personalInfoSchema,
  projectsSchema,
  skillsSchema,
  summarySchema,
} from "../../resume/section.schema";

const parsedResumeSchema = z.object({
  sections: z.array(
    z.object({
      type: z.enum([
        "personal_info",
        "summary",
        "experience",
        "education",
        "skills",
        "projects",
        "certifications",
        "languages",
        "awards",
      ]),
      data: z.unknown(),
    }),
  ),
});

const SYSTEM_PROMPT = `You are a professional resume parser. Your task is to extract structured data from raw resume text.

RULES:
- Only use information explicitly present in the resume text. Do not fabricate or infer experience, skills, or qualifications.
- Extract all sections that are present in the resume.
- For dates, use YYYY-MM format (e.g., "2022-01") or just YYYY if month is unknown.
- For "current" jobs, set endDate to null and current to true.
- Return ONLY valid JSON matching the specified schema. No prose, no markdown.

OUTPUT FORMAT:
Return a JSON object with this structure:
{
  "sections": [
    { "type": "personal_info", "data": { ... } },
    { "type": "summary", "data": { "text": "..." } },
    { "type": "experience", "data": { "items": [...] } },
    { "type": "education", "data": { "items": [...] } },
    { "type": "skills", "data": { "categories": [{ "name": "...", "items": [...] }] } },
    { "type": "projects", "data": { "items": [...] } },
    { "type": "certifications", "data": { "items": [...] } },
    { "type": "languages", "data": { "items": [...] } },
    { "type": "awards", "data": { "items": [...] } }
  ]
}

Only include sections that actually exist in the resume. Always include personal_info if any contact information is present.`;

const sectionValidators: Record<SectionType, z.ZodTypeAny> = {
  personal_info: personalInfoSchema,
  summary: summarySchema,
  experience: experienceSchema,
  education: educationSchema,
  skills: skillsSchema,
  projects: projectsSchema,
  certifications: certificationsSchema,
  languages: languagesSchema,
  awards: awardsSchema,
};

export interface StructuredSection {
  type: SectionType;
  data: unknown;
}

export async function structureResumeText(
  rawText: string,
  apiKey: string,
): Promise<StructuredSection[]> {
  const anthropic = createAnthropic({ apiKey });

  const { text } = await generateText({
    model: anthropic("claude-sonnet-4-6"),
    temperature: 0,
    system: SYSTEM_PROMPT,
    prompt: `Parse the following resume text into structured sections:\n\n${rawText}`,
  });

  const jsonText = extractJson(text);
  const parsed = parsedResumeSchema.parse(JSON.parse(jsonText));

  const validated: StructuredSection[] = [];
  for (const section of parsed.sections) {
    const validator = sectionValidators[section.type as SectionType];
    if (!validator) continue;

    const result = validator.safeParse(section.data);
    if (result.success) {
      validated.push({ type: section.type as SectionType, data: result.data });
    }
  }

  return validated;
}

function extractJson(text: string): string {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("No JSON found in LLM response");
  }
  return jsonMatch[0];
}
