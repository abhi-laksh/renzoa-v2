import { z } from "zod";

export const resumeStatusSchema = z.enum(["uploading", "parsing", "parsed", "failed"]);
export const resumeSourceTypeSchema = z.enum(["upload", "linkedin", "manual"]);
export const sectionTypeSchema = z.enum([
  "personal_info",
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "languages",
  "awards",
]);

export const resumeDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  status: resumeStatusSchema,
  sourceType: resumeSourceTypeSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const resumeSectionDtoSchema = z.object({
  id: z.string(),
  type: sectionTypeSchema,
  order: z.number(),
  data: z.unknown(),
});

export const resumeDetailDtoSchema = resumeDtoSchema.extend({
  originalFileName: z.string().nullable(),
  sections: z.array(resumeSectionDtoSchema),
});

export const listResumesQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: resumeStatusSchema.optional(),
});

// Section data schemas (for LLM output validation)

export const personalInfoDataSchema = z.object({
  fullName: z.string(),
  email: z.string().optional(),
  phone: z.string().optional(),
  location: z.string().optional(),
  linkedinUrl: z.string().optional(),
  portfolioUrl: z.string().optional(),
});

export const summaryDataSchema = z.object({
  text: z.string(),
});

export const experienceItemSchema = z.object({
  company: z.string(),
  title: z.string(),
  location: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().nullable().optional(),
  current: z.boolean().optional(),
  bullets: z.array(z.string()),
});

export const experienceDataSchema = z.object({
  items: z.array(experienceItemSchema),
});

export const educationItemSchema = z.object({
  institution: z.string(),
  degree: z.string().optional(),
  field: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  gpa: z.string().optional(),
});

export const educationDataSchema = z.object({
  items: z.array(educationItemSchema),
});

export const skillsCategorySchema = z.object({
  name: z.string(),
  items: z.array(z.string()),
});

export const skillsDataSchema = z.object({
  categories: z.array(skillsCategorySchema),
});

export const projectItemSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  url: z.string().optional(),
  technologies: z.array(z.string()).optional(),
  bullets: z.array(z.string()).optional(),
});

export const projectsDataSchema = z.object({
  items: z.array(projectItemSchema),
});

export const certificationItemSchema = z.object({
  name: z.string(),
  issuer: z.string().optional(),
  date: z.string().optional(),
  url: z.string().nullable().optional(),
});

export const certificationsDataSchema = z.object({
  items: z.array(certificationItemSchema),
});

export const languageItemSchema = z.object({
  language: z.string(),
  proficiency: z.string().optional(),
});

export const languagesDataSchema = z.object({
  items: z.array(languageItemSchema),
});

export const awardItemSchema = z.object({
  title: z.string(),
  issuer: z.string().optional(),
  date: z.string().optional(),
  description: z.string().optional(),
});

export const awardsDataSchema = z.object({
  items: z.array(awardItemSchema),
});

export const llmStructuredResumeSchema = z.object({
  personal_info: personalInfoDataSchema.optional(),
  summary: summaryDataSchema.optional(),
  experience: experienceDataSchema.optional(),
  education: educationDataSchema.optional(),
  skills: skillsDataSchema.optional(),
  projects: projectsDataSchema.optional(),
  certifications: certificationsDataSchema.optional(),
  languages: languagesDataSchema.optional(),
  awards: awardsDataSchema.optional(),
});

export type LlmStructuredResume = z.infer<typeof llmStructuredResumeSchema>;
