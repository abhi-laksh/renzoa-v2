import { z } from "zod";
import { SECTION_TYPES } from "./section.schema";

export const listResumesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(["uploading", "parsing", "parsed", "failed"]).optional(),
});

export const updateResumeTitleSchema = z.object({
  title: z.string().min(1).max(100),
});

export const addSectionSchema = z.object({
  type: z.enum(SECTION_TYPES),
  data: z.record(z.string(), z.unknown()).optional(),
});

export const updateSectionSchema = z.object({
  data: z.record(z.string(), z.unknown()),
});

export const reorderSectionsSchema = z.object({
  order: z.array(z.string()).min(1),
});
