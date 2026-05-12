import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { ResumeRepository } from "../resume/repository";
import type { JobsRepository } from "../jobs/repository";
import type { InterviewQaRepository } from "./repository";
import { selectQaStrategy } from "./strategies";
import {
  qaItemsEnvelope,
  type GenerateQaInput,
  type QaItem,
} from "./schema";

const DEFAULT_COUNT = 10;

export interface GenerateDeps {
  ai: AiAdapter;
  resumeRepo: ResumeRepository;
  jobsRepo: JobsRepository;
  qaRepo: InterviewQaRepository;
  userId: string;
}

export async function generateQaSet(
  input: GenerateQaInput,
  deps: GenerateDeps,
): Promise<{ qaSetId: string; strategy: GenerateQaInput["strategy"]; items: QaItem[] }> {
  const [resume, job] = await Promise.all([
    deps.resumeRepo.getById(deps.userId, input.resumeId),
    deps.jobsRepo.getById(deps.userId, input.jobId),
  ]);
  if (!resume) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  if (!job) throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });

  const strategy = selectQaStrategy(input.strategy);
  const count = input.count ?? DEFAULT_COUNT;

  let envelope;
  try {
    envelope = await deps.ai.generateQaItems(qaItemsEnvelope, {
      resume: resume.content,
      job: { title: job.title, company: job.company, description: job.description },
      count,
      strategy: strategy.name,
      systemPrompt: strategy.systemPrompt,
    });
  } catch (err) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "AI failed to produce a valid Q&A array",
      cause: err,
    });
  }

  const items = envelope.items.slice(0, count);
  if (items.length === 0) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "AI returned no items" });
  }

  const row = await deps.qaRepo.create({
    userId: deps.userId,
    resumeId: input.resumeId,
    jobId: input.jobId,
    strategy: input.strategy,
    items,
  });

  return { qaSetId: row.id, strategy: input.strategy, items };
}
