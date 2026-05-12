import { z } from "zod";

export const pdfParseJobSchema = z.object({
  type: z.literal("pdf-parse"),
  uploadId: z.string(),
  userId: z.string(),
  r2Key: z.string(),
});

export type PdfParseJob = z.infer<typeof pdfParseJobSchema>;
