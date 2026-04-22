import { createDb } from "../../db/index";
import { createLlmClient } from "../../lib/llm/client";
import { parsePdfBuffer } from "../../lib/parser/pdf-parser";
import { structureResumeWithLlm } from "../../lib/parser/llm-structurer";
import { downloadFromR2 } from "../../lib/storage/r2";
import { createResumeRepository } from "../../resume/resume.repository";
import type { AppEnv } from "../../common/types";
import type { ResumeSectionType } from "../../resume/resume.dto";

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
  const llm = createLlmClient(env.ANTHROPIC_API_KEY);

  const { resumeId, fileKey } = message;

  try {
    const object = await downloadFromR2(env.FILES, fileKey);

    if (!object) {
      await repository.updateStatus(resumeId, {
        status: "failed",
        errorMessage: "PDF file not found in storage.",
      });
      return;
    }

    const buffer = await object.arrayBuffer();
    const { text: rawText } = await parsePdfBuffer(buffer);

    if (!rawText.trim()) {
      await repository.updateStatus(resumeId, {
        status: "failed",
        errorMessage: "Could not extract text from PDF. Please upload a text-based PDF.",
      });
      return;
    }

    await repository.updateStatus(resumeId, { status: "parsing", rawText });

    const parsed = await structureResumeWithLlm(llm, rawText);

    const sections: Array<{ type: ResumeSectionType; order: number; data: Record<string, unknown> }> =
      [];
    let order = 0;

    if (parsed.personal_info) {
      sections.push({ type: "personal_info", order: order++, data: parsed.personal_info as Record<string, unknown> });
    }
    if (parsed.summary) {
      sections.push({ type: "summary", order: order++, data: parsed.summary as Record<string, unknown> });
    }
    if (parsed.experience?.length) {
      sections.push({ type: "experience", order: order++, data: { items: parsed.experience } });
    }
    if (parsed.education?.length) {
      sections.push({ type: "education", order: order++, data: { items: parsed.education } });
    }
    if (parsed.skills?.length) {
      sections.push({ type: "skills", order: order++, data: { categories: parsed.skills } });
    }
    if (parsed.projects?.length) {
      sections.push({ type: "projects", order: order++, data: { items: parsed.projects } });
    }
    if (parsed.certifications?.length) {
      sections.push({ type: "certifications", order: order++, data: { items: parsed.certifications } });
    }
    if (parsed.languages?.length) {
      sections.push({ type: "languages", order: order++, data: { items: parsed.languages } });
    }
    if (parsed.awards?.length) {
      sections.push({ type: "awards", order: order++, data: { items: parsed.awards } });
    }

    await repository.deleteSectionsByResumeId(resumeId);
    await repository.createSections(
      sections.map((s) => ({ resumeId, ...s })),
    );

    await repository.updateStatus(resumeId, { status: "parsed", rawText });

    console.info(JSON.stringify({ event: "resume-parsed", resumeId, sectionCount: sections.length }));
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected error during parsing.";
    console.error(JSON.stringify({ event: "resume-parse-failed", resumeId, error: message }));
    await repository.updateStatus(resumeId, { status: "failed", errorMessage: message });
  }
}
