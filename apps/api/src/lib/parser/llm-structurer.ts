import { z } from "zod";
import type { LlmClient } from "../llm";

const personalInfoSchema = z.object({
  fullName: z.string().nullable().default(null),
  email: z.string().nullable().default(null),
  phone: z.string().nullable().default(null),
  location: z.string().nullable().default(null),
  linkedinUrl: z.string().nullable().default(null),
  portfolioUrl: z.string().nullable().default(null),
});

const summarySchema = z.object({
  text: z.string(),
});

const experienceItemSchema = z.object({
  company: z.string(),
  title: z.string(),
  location: z.string().nullable().default(null),
  startDate: z.string().nullable().default(null),
  endDate: z.string().nullable().default(null),
  current: z.boolean().default(false),
  bullets: z.array(z.string()).default([]),
});

const experienceSchema = z.object({
  items: z.array(experienceItemSchema).default([]),
});

const educationItemSchema = z.object({
  institution: z.string(),
  degree: z.string().nullable().default(null),
  field: z.string().nullable().default(null),
  startDate: z.string().nullable().default(null),
  endDate: z.string().nullable().default(null),
  gpa: z.string().nullable().default(null),
});

const educationSchema = z.object({
  items: z.array(educationItemSchema).default([]),
});

const skillsCategorySchema = z.object({
  name: z.string(),
  items: z.array(z.string()).default([]),
});

const skillsSchema = z.object({
  categories: z.array(skillsCategorySchema).default([]),
});

const projectItemSchema = z.object({
  name: z.string(),
  description: z.string().nullable().default(null),
  url: z.string().nullable().default(null),
  technologies: z.array(z.string()).default([]),
  bullets: z.array(z.string()).default([]),
});

const projectsSchema = z.object({
  items: z.array(projectItemSchema).default([]),
});

const certificationItemSchema = z.object({
  name: z.string(),
  issuer: z.string().nullable().default(null),
  date: z.string().nullable().default(null),
  url: z.string().nullable().default(null),
});

const certificationsSchema = z.object({
  items: z.array(certificationItemSchema).default([]),
});

const languageItemSchema = z.object({
  language: z.string(),
  proficiency: z.string().nullable().default(null),
});

const languagesSchema = z.object({
  items: z.array(languageItemSchema).default([]),
});

const awardItemSchema = z.object({
  title: z.string(),
  issuer: z.string().nullable().default(null),
  date: z.string().nullable().default(null),
  description: z.string().nullable().default(null),
});

const awardsSchema = z.object({
  items: z.array(awardItemSchema).default([]),
});

export const parsedResumeSchema = z.object({
  personal_info: personalInfoSchema,
  summary: summarySchema.nullable().default(null),
  experience: experienceSchema.nullable().default(null),
  education: educationSchema.nullable().default(null),
  skills: skillsSchema.nullable().default(null),
  projects: projectsSchema.nullable().default(null),
  certifications: certificationsSchema.nullable().default(null),
  languages: languagesSchema.nullable().default(null),
  awards: awardsSchema.nullable().default(null),
});

export type ParsedResume = z.infer<typeof parsedResumeSchema>;

const SYSTEM_PROMPT = `You are a professional resume parser. Your task is to extract structured data from raw resume text.

RULES:
- Only extract information that is explicitly present in the resume text. Do not invent or fabricate any data.
- If a section is absent from the resume, return null for that section.
- For dates, use YYYY-MM format when possible (e.g., "2022-01"). Use null if the date is unclear.
- For current positions, set "current" to true and "endDate" to null.
- Skills should be organized into logical categories based on what is in the resume.

OUTPUT FORMAT:
Return a valid JSON object with this exact structure:
{
  "personal_info": { "fullName": string|null, "email": string|null, "phone": string|null, "location": string|null, "linkedinUrl": string|null, "portfolioUrl": string|null },
  "summary": { "text": string } | null,
  "experience": { "items": [{ "company": string, "title": string, "location": string|null, "startDate": string|null, "endDate": string|null, "current": boolean, "bullets": string[] }] } | null,
  "education": { "items": [{ "institution": string, "degree": string|null, "field": string|null, "startDate": string|null, "endDate": string|null, "gpa": string|null }] } | null,
  "skills": { "categories": [{ "name": string, "items": string[] }] } | null,
  "projects": { "items": [{ "name": string, "description": string|null, "url": string|null, "technologies": string[], "bullets": string[] }] } | null,
  "certifications": { "items": [{ "name": string, "issuer": string|null, "date": string|null, "url": string|null }] } | null,
  "languages": { "items": [{ "language": string, "proficiency": string|null }] } | null,
  "awards": { "items": [{ "title": string, "issuer": string|null, "date": string|null, "description": string|null }] } | null
}

Return ONLY the JSON object, no additional text or markdown.`;

export async function structureResumeText(
  rawText: string,
  llm: LlmClient,
): Promise<ParsedResume> {
  return llm.generateStructuredOutput({
    systemPrompt: SYSTEM_PROMPT,
    userPrompt: `Parse the following resume text into structured JSON:\n\n${rawText}`,
    schema: parsedResumeSchema,
    temperature: 0,
  });
}

export type PersonalInfoData = z.infer<typeof personalInfoSchema>;
export type SummaryData = z.infer<typeof summarySchema>;
export type ExperienceData = z.infer<typeof experienceSchema>;
export type EducationData = z.infer<typeof educationSchema>;
export type SkillsData = z.infer<typeof skillsSchema>;
export type ProjectsData = z.infer<typeof projectsSchema>;
export type CertificationsData = z.infer<typeof certificationsSchema>;
export type LanguagesData = z.infer<typeof languagesSchema>;
export type AwardsData = z.infer<typeof awardsSchema>;
