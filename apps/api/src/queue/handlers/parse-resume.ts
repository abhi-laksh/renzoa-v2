import { nanoid } from "nanoid";
import { extractPdfText } from "../../lib/parser/pdf-parser";
import { structureResumeText } from "../../lib/parser/llm-structurer";
import { createResumeRepository } from "../../resume/resume.repository";
import type { ParseResumeJobPayload, ResumeParserDependencies } from "../../resume/resume.types";

type SectionType =
  | "personal_info"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "languages"
  | "awards";

export async function handleParseResume(
  payload: ParseResumeJobPayload,
  deps: ResumeParserDependencies,
): Promise<void> {
  const { resumeId, fileKey } = payload;
  const repository = createResumeRepository(deps.db);

  try {
    const fileBuffer = await deps.storage.download(fileKey);

    if (!fileBuffer) {
      await repository.updateResumeStatus(resumeId, "failed");
      console.error(JSON.stringify({ event: "parse-resume.file-not-found", resumeId, fileKey }));
      return;
    }

    const rawText = await extractPdfText(fileBuffer);

    if (!rawText.trim()) {
      await repository.updateResumeStatus(resumeId, "failed");
      console.error(JSON.stringify({ event: "parse-resume.empty-text", resumeId }));
      return;
    }

    await repository.updateResumeStatus(resumeId, "parsing", { rawText });

    const parsed = await structureResumeText(rawText, deps.llm);

    await repository.deleteAllSections(resumeId);

    const sectionEntries: Array<{ type: SectionType; data: Record<string, unknown> | null }> = [
      { type: "personal_info", data: parsed.personal_info as Record<string, unknown> },
      { type: "summary", data: parsed.summary as Record<string, unknown> | null },
      { type: "experience", data: parsed.experience as Record<string, unknown> | null },
      { type: "education", data: parsed.education as Record<string, unknown> | null },
      { type: "skills", data: parsed.skills as Record<string, unknown> | null },
      { type: "projects", data: parsed.projects as Record<string, unknown> | null },
      { type: "certifications", data: parsed.certifications as Record<string, unknown> | null },
      { type: "languages", data: parsed.languages as Record<string, unknown> | null },
      { type: "awards", data: parsed.awards as Record<string, unknown> | null },
    ];

    let order = 0;
    for (const { type, data } of sectionEntries) {
      if (!data) continue;
      await repository.createSection({
        id: `sec_${nanoid(12)}`,
        resumeId,
        type,
        order: order++,
        data,
      });
    }

    await repository.updateResumeStatus(resumeId, "parsed");

    console.info(
      JSON.stringify({ event: "parse-resume.completed", resumeId, sectionsCreated: order }),
    );
  } catch (error) {
    await repository.updateResumeStatus(resumeId, "failed");
    console.error(
      JSON.stringify({
        event: "parse-resume.error",
        resumeId,
        error: error instanceof Error ? error.message : String(error),
      }),
    );
    throw error;
  }
}
