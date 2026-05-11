import { z } from "zod";

export const PdfParseJobSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("pdf"),
    uploadId: z.string(),
    userId: z.string(),
    r2Key: z.string(),
  }),
  z.object({
    type: z.literal("linkedin"),
    uploadId: z.string(),
    userId: z.string(),
    kvKey: z.string().optional(),
    r2Key: z.string().optional(),
  }),
]);

export type PdfParseJob = z.infer<typeof PdfParseJobSchema>;
