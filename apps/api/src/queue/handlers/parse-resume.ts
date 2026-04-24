import { nanoid } from "nanoid";
import type { AppEnv } from "../../common/types";
import { createDb } from "../../db/index";
import {
  LlmStructureError,
  LlmTransientError,
  structureResume,
} from "../../lib/parser/llm-structurer";
import {
  PdfCorruptError,
  PdfEmptyError,
  PdfPasswordProtectedError,
  extractText,
} from "../../lib/parser/pdf-parser";
import { downloadFile } from "../../lib/storage/r2";
import { createResumeRepository } from "../../resume/resume.repository";

export interface ParseResumeMessage {
  resumeId: string;
  userId: string;
}

export async function handleParseResume(
  message: ParseResumeMessage,
  env: AppEnv["Bindings"],
): Promise<void> {
  const db = createDb(env);
  const repo = createResumeRepository(db);

  const row = await repo.getResumeById(message.resumeId);
  if (!row) {
    console.info(
      JSON.stringify({ event: "parse_resume_skipped_missing", resumeId: message.resumeId }),
    );
    return;
  }
  if (row.status !== "parsing") {
    console.info(
      JSON.stringify({
        event: "parse_resume_skipped_status",
        resumeId: row.id,
        status: row.status,
      }),
    );
    return;
  }
  if (!row.originalFileKey) {
    await repo.updateResumeStatus(row.id, {
      status: "failed",
      errorMessage: "missing-file-key",
    });
    return;
  }

  let object: R2ObjectBody | null = null;
  try {
    object = (await downloadFile(env.FILES, row.originalFileKey)) as R2ObjectBody | null;
  } catch (err) {
    throw err instanceof Error ? err : new Error("r2 download failed");
  }
  if (!object) {
    await repo.updateResumeStatus(row.id, {
      status: "failed",
      errorMessage: "original-file-not-found",
    });
    return;
  }

  let buffer: ArrayBuffer;
  try {
    buffer = await object.arrayBuffer();
  } catch (err) {
    throw err instanceof Error ? err : new Error("r2 read failed");
  }

  let text: string;
  try {
    text = await extractText(buffer);
  } catch (err) {
    if (err instanceof PdfEmptyError) {
      await repo.updateResumeStatus(row.id, {
        status: "failed",
        errorMessage: "no-text-extracted",
      });
      return;
    }
    if (err instanceof PdfPasswordProtectedError) {
      await repo.updateResumeStatus(row.id, {
        status: "failed",
        errorMessage: "pdf-password-protected",
      });
      return;
    }
    if (err instanceof PdfCorruptError) {
      await repo.updateResumeStatus(row.id, {
        status: "failed",
        errorMessage: "pdf-corrupt",
      });
      return;
    }
    throw err;
  }

  let structured;
  try {
    structured = await structureResume(text, env);
  } catch (err) {
    if (err instanceof LlmTransientError) {
      throw err;
    }
    if (err instanceof LlmStructureError) {
      await repo.updateResumeStatus(row.id, {
        status: "failed",
        errorMessage: `llm-structure-failed: ${err.message}`,
      });
      return;
    }
    throw err;
  }

  // Re-check status in case resume was deleted mid-parse
  const fresh = await repo.getResumeById(row.id);
  if (!fresh || fresh.status !== "parsing") {
    console.info(
      JSON.stringify({
        event: "parse_resume_aborted_after_llm",
        resumeId: row.id,
        status: fresh?.status ?? "missing",
      }),
    );
    return;
  }

  const sectionInputs = structured.sections.map((s, index) => ({
    id: `sec_${nanoid(10)}`,
    type: s.type,
    order: index,
    data: s.data,
  }));

  await repo.replaceResumeSections(row.id, sectionInputs, "parsed");
  await repo.updateResumeStatus(row.id, {
    status: "parsed",
    rawText: text,
    errorMessage: null,
  });
}
