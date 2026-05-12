import { TRPCError } from "@trpc/server";
import type { AiAdapter } from "../../adapters/ai";
import type { ResumeRepository } from "../resume/repository";
import type { JobsRepository } from "../jobs/repository";
import type { ConceptsRepository } from "./repository";
import { DEFAULT_TOPIC_STRATEGY, selectTopicStrategy } from "./strategies";
import { topicsEnvelope, type ExtractTopicsInput } from "./schema";

const DEFAULT_CAP = 30;

export interface ExtractDeps {
  ai: AiAdapter;
  resumeRepo: ResumeRepository;
  jobsRepo: JobsRepository;
  conceptsRepo: ConceptsRepository;
  userId: string;
}

function dedupe(topics: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of topics) {
    const t = raw.trim().toLowerCase();
    if (!t || seen.has(t)) continue;
    seen.add(t);
    out.push(raw.trim());
  }
  return out;
}

export async function extractConceptTopics(
  input: ExtractTopicsInput,
  deps: ExtractDeps,
): Promise<{ topicSetId: string; topics: string[] }> {
  const [resume, job] = await Promise.all([
    deps.resumeRepo.getById(deps.userId, input.resumeId),
    deps.jobsRepo.getById(deps.userId, input.jobId),
  ]);
  if (!resume) throw new TRPCError({ code: "NOT_FOUND", message: "Resume not found" });
  if (!job) throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });

  const strategyName = input.strategy ?? DEFAULT_TOPIC_STRATEGY;
  const strategy = selectTopicStrategy(strategyName);
  const cap = input.cap ?? DEFAULT_CAP;

  let envelope;
  try {
    envelope = await deps.ai.extractTopics(topicsEnvelope, {
      resume: resume.content,
      job: { title: job.title, company: job.company, description: job.description },
      cap,
      strategy: strategy.name,
      systemPrompt: strategy.systemPrompt,
    });
  } catch (err) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "AI failed to produce topics",
      cause: err,
    });
  }

  const topics = dedupe(envelope.topics).slice(0, cap);
  if (topics.length === 0) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "AI returned no topics" });
  }

  const row = await deps.conceptsRepo.create({
    userId: deps.userId,
    resumeId: input.resumeId,
    jobId: input.jobId,
    strategy: strategyName,
    topics,
  });

  return { topicSetId: row.id, topics };
}
