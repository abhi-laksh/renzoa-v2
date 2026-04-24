import { z } from "zod";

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

export const RESUME_STATUSES = ["uploading", "parsing", "parsed", "failed"] as const;
export const RESUME_SOURCE_TYPES = ["upload", "linkedin", "manual"] as const;

export const sectionTypeSchema = z.enum(SECTION_TYPES);
export type SectionType = z.infer<typeof sectionTypeSchema>;

const personalInfoSchema = z
  .object({
    fullName: z.string().nullish(),
    email: z.string().nullish(),
    phone: z.string().nullish(),
    location: z.string().nullish(),
    linkedinUrl: z.string().nullish(),
    portfolioUrl: z.string().nullish(),
  })
  .loose();

const summarySchema = z
  .object({
    text: z.string(),
  })
  .loose();

const experienceItemSchema = z
  .object({
    company: z.string(),
    title: z.string(),
    location: z.string().nullish(),
    startDate: z.string().nullish(),
    endDate: z.string().nullish(),
    current: z.boolean().optional().default(false),
    bullets: z.array(z.string()).default([]),
  })
  .loose();

const experienceSchema = z
  .object({
    items: z.array(experienceItemSchema).default([]),
  })
  .loose();

const educationItemSchema = z
  .object({
    institution: z.string(),
    degree: z.string().nullish(),
    field: z.string().nullish(),
    startDate: z.string().nullish(),
    endDate: z.string().nullish(),
    gpa: z.string().nullish(),
  })
  .loose();

const educationSchema = z
  .object({
    items: z.array(educationItemSchema).default([]),
  })
  .loose();

const skillsSchema = z
  .object({
    categories: z
      .array(
        z
          .object({
            name: z.string(),
            items: z.array(z.string()).default([]),
          })
          .loose(),
      )
      .default([]),
  })
  .loose();

const projectItemSchema = z
  .object({
    name: z.string(),
    description: z.string().nullish(),
    url: z.string().nullish(),
    technologies: z.array(z.string()).default([]),
    bullets: z.array(z.string()).default([]),
  })
  .loose();

const projectsSchema = z
  .object({
    items: z.array(projectItemSchema).default([]),
  })
  .loose();

const certificationItemSchema = z
  .object({
    name: z.string(),
    issuer: z.string().nullish(),
    date: z.string().nullish(),
    url: z.string().nullish(),
  })
  .loose();

const certificationsSchema = z
  .object({
    items: z.array(certificationItemSchema).default([]),
  })
  .loose();

const languageItemSchema = z
  .object({
    language: z.string(),
    proficiency: z.string().nullish(),
  })
  .loose();

const languagesSchema = z
  .object({
    items: z.array(languageItemSchema).default([]),
  })
  .loose();

const awardItemSchema = z
  .object({
    name: z.string(),
    issuer: z.string().nullish(),
    date: z.string().nullish(),
    description: z.string().nullish(),
  })
  .loose();

const awardsSchema = z
  .object({
    items: z.array(awardItemSchema).default([]),
  })
  .loose();

export const sectionSchemaByType = {
  personal_info: personalInfoSchema,
  summary: summarySchema,
  experience: experienceSchema,
  education: educationSchema,
  skills: skillsSchema,
  projects: projectsSchema,
  certifications: certificationsSchema,
  languages: languagesSchema,
  awards: awardsSchema,
} as const;

export const llmSectionSchema = z
  .object({
    type: sectionTypeSchema,
    data: z.unknown(),
  })
  .loose();

export const resumeLlmOutputSchema = z.object({
  sections: z.array(llmSectionSchema).default([]),
});

export type ResumeLlmOutput = z.infer<typeof resumeLlmOutputSchema>;

export function validateSectionData(type: SectionType, data: unknown) {
  const schema = sectionSchemaByType[type];
  return schema.parse(data);
}

// --- Request schemas ---

export const listResumesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(RESUME_STATUSES).optional(),
});

export const uploadResumeFormSchema = z.object({
  title: z.string().min(1).max(100).optional(),
});

// --- Response schemas ---

export const resumeSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  status: z.enum(RESUME_STATUSES),
  sourceType: z.enum(RESUME_SOURCE_TYPES),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const resumeSectionSchema = z.object({
  id: z.string(),
  type: sectionTypeSchema,
  order: z.number().int(),
  data: z.unknown(),
});

export const resumeDetailSchema = resumeSummarySchema.extend({
  originalFileName: z.string().nullable(),
  errorMessage: z.string().nullable(),
  sections: z.array(resumeSectionSchema),
});

export const resumeListResponseSchema = z.object({
  items: z.array(resumeSummarySchema),
  pagination: z.object({
    page: z.number().int(),
    limit: z.number().int(),
    total: z.number().int(),
    totalPages: z.number().int(),
  }),
});

export const uploadResumeResponseSchema = resumeSummarySchema;
export const deleteResumeResponseSchema = z.object({ deleted: z.boolean() });
