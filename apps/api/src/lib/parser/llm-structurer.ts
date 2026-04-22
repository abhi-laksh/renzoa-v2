import { z } from "zod";
import type { LlmClient } from "../llm/client";

const personalInfoSchema = z.object({
  fullName: z.string(),
  email: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  linkedinUrl: z.string().nullable().optional(),
  portfolioUrl: z.string().nullable().optional(),
});

const summarySchema = z.object({
  text: z.string(),
});

const experienceItemSchema = z.object({
  company: z.string(),
  title: z.string(),
  location: z.string().nullable().optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  current: z.boolean().optional().default(false),
  bullets: z.array(z.string()).default([]),
});

const educationItemSchema = z.object({
  institution: z.string(),
  degree: z.string().nullable().optional(),
  field: z.string().nullable().optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  gpa: z.string().nullable().optional(),
});

const skillsCategorySchema = z.object({
  name: z.string(),
  items: z.array(z.string()),
});

const projectItemSchema = z.object({
  name: z.string(),
  description: z.string().nullable().optional(),
  url: z.string().nullable().optional(),
  technologies: z.array(z.string()).default([]),
  bullets: z.array(z.string()).default([]),
});

const certificationItemSchema = z.object({
  name: z.string(),
  issuer: z.string().nullable().optional(),
  date: z.string().nullable().optional(),
  url: z.string().nullable().optional(),
});

const languageItemSchema = z.object({
  language: z.string(),
  proficiency: z.string().nullable().optional(),
});

const awardItemSchema = z.object({
  title: z.string(),
  issuer: z.string().nullable().optional(),
  date: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
});

const parsedResumeSchema = z.object({
  title: z.string(),
  personal_info: personalInfoSchema.optional(),
  summary: summarySchema.optional(),
  experience: z.array(experienceItemSchema).optional(),
  education: z.array(educationItemSchema).optional(),
  skills: z.array(skillsCategorySchema).optional(),
  projects: z.array(projectItemSchema).optional(),
  certifications: z.array(certificationItemSchema).optional(),
  languages: z.array(languageItemSchema).optional(),
  awards: z.array(awardItemSchema).optional(),
});

export type ParsedResume = z.infer<typeof parsedResumeSchema>;

const SYSTEM_PROMPT = `You are an expert resume parser. Your task is to extract structured data from raw resume text.

RULES:
- Only use information explicitly present in the resume text. Do not invent or infer details.
- Dates should be formatted as "YYYY-MM" (e.g., "2022-01") or null if not present.
- For experience, set current=true only if the role is clearly marked as current/present.
- For skills, group them into logical categories (e.g., Languages, Frameworks, Tools, Cloud).
- The title field should be the person's full name or a descriptive resume title derived from their name.
- Return only sections that have actual content. Omit sections with no data.

OUTPUT FORMAT:
Return a valid JSON object with these optional fields:
{
  "title": "string (person's name or resume title)",
  "personal_info": { fullName, email, phone, location, linkedinUrl, portfolioUrl },
  "summary": { "text": "string" },
  "experience": [{ company, title, location, startDate, endDate, current, bullets }],
  "education": [{ institution, degree, field, startDate, endDate, gpa }],
  "skills": [{ "name": "category name", "items": ["skill1", "skill2"] }],
  "projects": [{ name, description, url, technologies, bullets }],
  "certifications": [{ name, issuer, date, url }],
  "languages": [{ language, proficiency }],
  "awards": [{ title, issuer, date, description }]
}`;

export async function structureResumeWithLlm(
  llm: LlmClient,
  rawText: string,
): Promise<ParsedResume> {
  return llm.generateStructuredOutput({
    systemPrompt: SYSTEM_PROMPT,
    userPrompt: `Parse the following resume text into structured JSON:\n\n${rawText}`,
    schema: parsedResumeSchema,
    temperature: 0,
  });
}
