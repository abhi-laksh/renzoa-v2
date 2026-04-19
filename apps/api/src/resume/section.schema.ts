import { z } from "zod";

export const personalInfoSchema = z.object({
  fullName: z.string().min(1),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  linkedinUrl: z.string().url().optional().nullable(),
  portfolioUrl: z.string().url().optional().nullable(),
});

export const summarySchema = z.object({
  text: z.string().min(1),
});

export const experienceItemSchema = z.object({
  company: z.string().min(1),
  title: z.string().min(1),
  location: z.string().optional().nullable(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  current: z.boolean().optional().default(false),
  bullets: z.array(z.string()).default([]),
});

export const experienceSchema = z.object({
  items: z.array(experienceItemSchema).default([]),
});

export const educationItemSchema = z.object({
  institution: z.string().min(1),
  degree: z.string().optional().nullable(),
  field: z.string().optional().nullable(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  gpa: z.string().optional().nullable(),
});

export const educationSchema = z.object({
  items: z.array(educationItemSchema).default([]),
});

export const skillsCategorySchema = z.object({
  name: z.string().min(1),
  items: z.array(z.string()).default([]),
});

export const skillsSchema = z.object({
  categories: z.array(skillsCategorySchema).default([]),
});

export const projectItemSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().nullable(),
  url: z.string().url().optional().nullable(),
  technologies: z.array(z.string()).default([]),
  bullets: z.array(z.string()).default([]),
});

export const projectsSchema = z.object({
  items: z.array(projectItemSchema).default([]),
});

export const certificationItemSchema = z.object({
  name: z.string().min(1),
  issuer: z.string().optional().nullable(),
  date: z.string().optional().nullable(),
  url: z.string().url().optional().nullable(),
});

export const certificationsSchema = z.object({
  items: z.array(certificationItemSchema).default([]),
});

export const languageItemSchema = z.object({
  language: z.string().min(1),
  proficiency: z.string().optional().nullable(),
});

export const languagesSchema = z.object({
  items: z.array(languageItemSchema).default([]),
});

export const awardItemSchema = z.object({
  title: z.string().min(1),
  issuer: z.string().optional().nullable(),
  date: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
});

export const awardsSchema = z.object({
  items: z.array(awardItemSchema).default([]),
});

export const SECTION_TYPES = [
  "personal_info",
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "languages",
  "awards",
] as const;

export type SectionType = (typeof SECTION_TYPES)[number];

export const SINGLETON_SECTION_TYPES: SectionType[] = ["personal_info", "summary"];

export const sectionDataSchemas: Record<SectionType, z.ZodTypeAny> = {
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

export const DEFAULT_SECTION_DATA: Record<SectionType, unknown> = {
  personal_info: { fullName: "" },
  summary: { text: "" },
  experience: { items: [] },
  education: { items: [] },
  skills: { categories: [] },
  projects: { items: [] },
  certifications: { items: [] },
  languages: { items: [] },
  awards: { items: [] },
};

export function validateSectionData(type: SectionType, data: unknown) {
  return sectionDataSchemas[type].safeParse(data);
}
