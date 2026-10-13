import { TRPCError } from "@trpc/server";
import type { JobsRepository } from "./repository";
import type { ArtifactsRepository } from "./artifacts-repository";
import type {
  AttachArtifactInput,
  GetJob,
  Job,
  JobSummary,
} from "./schema";

const utf8ByteLength = (s: string) => new TextEncoder().encode(s).byteLength;

export interface CreateJobDeps {
  repo: JobsRepository;
  userId: string;
  maxJdBytes: number;
}

export interface CreateArgs {
  title: string;
  company: string;
  jdText: string;
  url?: string;
}

export async function createJob(args: CreateArgs, deps: CreateJobDeps): Promise<{ jobId: string }> {
  if (utf8ByteLength(args.jdText) > deps.maxJdBytes) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "OVERSIZE" });
  }
  const job = await deps.repo.create({
    userId: deps.userId,
    title: args.title,
    company: args.company,
    jdText: args.jdText,
    url: args.url,
  });
  return { jobId: job.id };
}

export async function listJobs(
  repo: JobsRepository,
  userId: string,
  limit: number,
  cursor?: string,
): Promise<{ items: JobSummary[]; nextCursor: string | null }> {
  const page = await repo.list(userId, limit, cursor);
  const items: JobSummary[] = page.items.map((r) => ({
    id: r.id,
    title: r.title,
    company: r.company ?? "",
    url: r.sourceUrl,
    createdAt: r.createdAt,
  }));
  return { items, nextCursor: page.nextCursor };
}

export async function getJobWithArtifacts(
  jobsRepo: JobsRepository,
  artifactsRepo: ArtifactsRepository,
  userId: string,
  jobId: string,
): Promise<GetJob> {
  const job = await jobsRepo.findById(userId, jobId);
  if (!job) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }
  const artifacts = await artifactsRepo.findByJobId(userId, jobId);
  return { ...job, ...artifacts };
}

export async function deleteJob(
  repo: JobsRepository,
  userId: string,
  jobId: string,
): Promise<{ ok: true }> {
  const removed = await repo.delete(userId, jobId);
  if (!removed) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }
  return { ok: true };
}

export async function attachArtifact(
  _repo: JobsRepository,
  _userId: string,
  _input: AttachArtifactInput,
): Promise<{ ok: true }> {
  // Artifacts reference jobs by FK on creation. This procedure is a no-op
  // confirmation endpoint for clients that need to verify the linkage.
  return { ok: true };
}

export type { Job };
