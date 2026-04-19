import { createDb } from "../../db/index";
import { extractPdfText } from "../../lib/parser/pdf-parser";
import { createR2Storage } from "../../lib/storage/r2";
import { structureResumeText } from "../../lib/llm/structurer";
import { createResumeRepository } from "../../resume/resume.repository";
import { nanoid } from "nanoid";
import type { SectionType } from "../../resume/section.schema";

export interface ParseResumeMessage {
  type: "parse-resume";
  resumeId: string;
  fileKey: string;
}

export async function handleParseResume(
  message: ParseResumeMessage,
  env: {
    DB: D1Database;
    FILES: R2Bucket;
    ANTHROPIC_API_KEY: string;
  },
): Promise<void> {
  const db = createDb(env as Parameters<typeof createDb>[0]);
  const repository = createResumeRepository(db);
  const storage = createR2Storage(env.FILES);

  try {
    const buffer = await storage.download(message.fileKey);
    if (!buffer) {
      await repository.updateStatus(message.resumeId, "failed", {
        errorMessage: "File not found in storage.",
      });
      return;
    }

    const rawText = await extractPdfText(buffer);
    if (!rawText.trim()) {
      await repository.updateStatus(message.resumeId, "failed", {
        errorMessage: "Could not extract text from PDF. Please upload a text-based PDF.",
      });
      return;
    }

    const sections = await structureResumeText(rawText, env.ANTHROPIC_API_KEY);

    await repository.updateStatus(message.resumeId, "parsed", { rawText });

    for (let i = 0; i < sections.length; i++) {
      const section = sections[i];
      await repository.createSection({
        id: `sec_${nanoid()}`,
        resumeId: message.resumeId,
        type: section.type as SectionType,
        order: i,
        data: section.data,
      });
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error during parsing.";
    await repository.updateStatus(message.resumeId, "failed", {
      errorMessage,
    });
    throw error;
  }
}
