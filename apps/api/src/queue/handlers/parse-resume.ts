import { createDb } from "../../db/index";
import { createLlmClient } from "../../lib/llm/client";
import { extractPdfText } from "../../lib/parser/pdf-parser";
import { structureResumeText } from "../../lib/parser/llm-structurer";
import { downloadFromR2 } from "../../lib/storage/r2";
import { createResumeRepository } from "../../resume/resume.repository";
import type { AppEnv } from "../../common/types";
import type { ParseResumeQueueMessage } from "../../resume/resume.dto";

export async function handleParseResume(
  message: ParseResumeQueueMessage,
  env: AppEnv["Bindings"],
): Promise<void> {
  const db = createDb(env);
  const repository = createResumeRepository(db);

  const fileBuffer = await downloadFromR2(env.FILES, message.fileKey);

  if (!fileBuffer) {
    await repository.updateResumeStatus(message.resumeId, "failed", {
      errorMessage: "File not found in storage.",
    });
    return;
  }

  let rawText: string;

  try {
    rawText = await extractPdfText(fileBuffer);
  } catch (err) {
    await repository.updateResumeStatus(message.resumeId, "failed", {
      errorMessage: `PDF text extraction failed: ${err instanceof Error ? err.message : "Unknown error"}`,
    });
    return;
  }

  if (!rawText || rawText.length < 50) {
    await repository.updateResumeStatus(message.resumeId, "failed", {
      errorMessage: "Could not extract readable text from PDF. Please upload a text-based PDF.",
    });
    return;
  }

  await repository.updateResumeStatus(message.resumeId, "parsing", { rawText });

  const llm = createLlmClient(env.ANTHROPIC_API_KEY);

  let parsed;

  try {
    parsed = await structureResumeText(llm, rawText);
  } catch (err) {
    await repository.updateResumeStatus(message.resumeId, "failed", {
      errorMessage: `LLM structuring failed: ${err instanceof Error ? err.message : "Unknown error"}`,
    });
    return;
  }

  await repository.saveParsedSections(message.resumeId, parsed.sections);
  await repository.updateResumeStatus(message.resumeId, "parsed");
}
