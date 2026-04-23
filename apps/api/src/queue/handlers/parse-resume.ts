import { downloadFromR2 } from "../../lib/storage/r2";
import { extractTextFromPdf } from "../../lib/parser/pdf-parser";
import { structureResumeWithLlm } from "../../lib/parser/llm-structurer";
import { createDb } from "../../db/index";
import { createResumeRepository } from "../../resume/resume.repository";
import type { AppEnv } from "../../common/types";
import type { SectionType } from "../../resume/resume.types";

export interface ParseResumeMessage {
  type: "parse-resume";
  resumeId: string;
  fileKey: string;
}

export async function handleParseResume(
  message: ParseResumeMessage,
  env: AppEnv["Bindings"],
): Promise<void> {
  const db = createDb(env);
  const repository = createResumeRepository(db);

  try {
    const object = await downloadFromR2(env.FILES, message.fileKey);
    if (!object) {
      throw new Error(`File not found in R2: ${message.fileKey}`);
    }

    const buffer = await object.arrayBuffer();
    const rawText = await extractTextFromPdf(buffer);

    if (!rawText) {
      throw new Error(
        "No text could be extracted from the PDF. Please upload a text-based PDF.",
      );
    }

    await repository.updateStatus(message.resumeId, "parsing", { rawText });

    const structured = await structureResumeWithLlm(rawText, env);

    const { nanoid } = await import("nanoid");

    const sectionEntries = Object.entries(structured) as [
      SectionType,
      Record<string, unknown>,
    ][];

    await repository.deleteSectionsByResumeId(message.resumeId);

    for (let i = 0; i < sectionEntries.length; i++) {
      const [type, data] = sectionEntries[i];
      await repository.createSection({
        id: `sec_${nanoid()}`,
        resumeId: message.resumeId,
        type,
        order: i,
        data: JSON.stringify(data),
      });
    }

    await repository.updateStatus(message.resumeId, "parsed");
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "parse-resume-failed",
        resumeId: message.resumeId,
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    await repository.updateStatus(message.resumeId, "failed").catch(() => {});
    throw error;
  }
}
