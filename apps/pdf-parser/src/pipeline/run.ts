import { ZodError } from "zod";
import type { PdfParseJob } from "../schema/queue-message";
import type { Env } from "../types";
import { createDb } from "../db/client";
import { UploadRepository } from "../db/repositories/upload";
import { ResumeRepository } from "../db/repositories/resume";
import { getParsingStrategy } from "../strategies/parsing/index";
import { ResumeBuilder } from "../features/resume/builder";
import { buildDeps, type PipelineDeps } from "./deps";
import { PermanentError, isPermanentError } from "./errors";

export async function runPipeline(
  job: PdfParseJob,
  env: Env,
  deps: PipelineDeps = buildDeps(env),
): Promise<void> {
  const db = createDb(env.DB);
  const uploadRepo = new UploadRepository(db);
  const resumeRepo = new ResumeRepository(db);

  if (await uploadRepo.isTerminal(job.uploadId)) return;
  await uploadRepo.updateStatus(job.uploadId, "processing");

  try {
    const strategy = getParsingStrategy(job.type);
    const text = await strategy.extract(job, env, deps);

    const resumeJson = await deps.ai.structureResume(text);

    const builder = new ResumeBuilder();
    builder.setAll(resumeJson);

    let resume;
    try {
      resume = builder.build();
    } catch (err) {
      if (!(err instanceof ZodError)) throw err;
      resume = builder.buildPartial();
    }

    await resumeRepo.upsert({ userId: job.userId, uploadId: job.uploadId, resume });
    await uploadRepo.updateStatus(job.uploadId, "parsed");
  } catch (err) {
    if (isPermanentError(err)) {
      const message = err instanceof Error ? err.message : String(err);
      await uploadRepo.updateStatus(job.uploadId, "failed", message);
    }
    throw err;
  }
}

export { isPermanentError, PermanentError };
