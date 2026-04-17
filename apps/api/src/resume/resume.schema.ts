import { z } from "zod";

export const resumeStatusSchema = z.enum(["uploading", "parsing", "parsed", "failed"]);
export const resumeSourceTypeSchema = z.enum(["upload", "linkedin", "manual"]);

export const resumeSectionTypeSchema = z.enum([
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

// Section data schemas
export const personalInfoDataSchema = z.object({
  fullName: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  linkedinUrl: z.string().nullable().optional(),
  portfolioUrl: z.string().nullable().optional(),
});

export const summaryDataSchema = z.object({
  text: z.string(),
});

export const experienceItemSchema = z.object({
  company: z.string(),
  title: z.string(),
  location: z.string().nullable().optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  current: z.boolean().optional().default(false),
  bullets: z.array(z.string()).optional().default([]),
});

export const experienceDataSchema = z.object({
  items: z.array(experienceItemSchema),
});

export const educationItemSchema = z.object({
  institution: z.string(),
  degree: z.string().nullable().optional(),
  field: z.string().nullable().optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  gpa: z.string().nullable().optional(),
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
  description: z.string().nullable().optional(),
  url: z.string().nullable().optional(),
  technologies: z.array(z.string()).optional().default([]),
  bullets: z.array(z.string()).optional().default([]),
});

export const projectsDataSchema = z.object({
  items: z.array(projectItemSchema),
});

export const certificationItemSchema = z.object({
  name: z.string(),
  issuer: z.string().nullable().optional(),
  date: z.string().nullable().optional(),
  url: z.string().nullable().optional(),
});

export const certificationsDataSchema = z.object({
  items: z.array(certificationItemSchema),
});

export const languageItemSchema = z.object({
  language: z.string(),
  proficiency: z.string().nullable().optional(),
});

export const languagesDataSchema = z.object({
  items: z.array(languageItemSchema),
});

export const awardItemSchema = z.object({
  title: z.string(),
  issuer: z.string().nullable().optional(),
  date: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
});

export const awardsDataSchema = z.object({
  items: z.array(awardItemSchema),
});

export const resumeSectionDataSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("personal_info"), data: personalInfoDataSchema }),
  z.object({ type: z.literal("summary"), data: summaryDataSchema }),
  z.object({ type: z.literal("experience"), data: experienceDataSchema }),
  z.object({ type: z.literal("education"), data: educationDataSchema }),
  z.object({ type: z.literal("skills"), data: skillsDataSchema }),
  z.object({ type: z.literal("projects"), data: projectsDataSchema }),
  z.object({ type: z.literal("certifications"), data: certificationsDataSchema }),
  z.object({ type: z.literal("languages"), data: languagesDataSchema }),
  z.object({ type: z.literal("awards"), data: awardsDataSchema }),
]);

export const resumeSectionSchema = z.object({
  id: z.string(),
  resumeId: z.string(),
  type: resumeSectionTypeSchema,
  order: z.number(),
  data: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

export const resumeSchema = z.object({
  id: z.string(),
  userId: z.string(),
  title: z.string(),
  status: resumeStatusSchema,
  sourceType: resumeSourceTypeSchema,
  originalFileKey: z.string().nullable(),
  originalFileName: z.string().nullable(),
  rawText: z.string().nullable(),
  errorMessage: z.string().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

// Request schemas
export const uploadResumeRequestSchema = z.object({
  title: z.string().max(100).optional(),
});

export const listResumesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: resumeStatusSchema.optional(),
});

// LLM output schema — used to validate what the LLM returns
export const llmParsedResumeSchema = z.object({
  sections: z.array(
    z.object({
      type: resumeSectionTypeSchema,
      order: z.number().int().min(0),
      data: z.record(z.string(), z.unknown()),
    }),
  ),
});
