import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { DrizzleD1 } from "../../db/client";
import {
  jobArtifacts,
  resumes,
  coverLetters,
  qaSets,
  topicSets,
} from "../../db/schema";

export type ArtifactKind =
  | "tailored_resume"
  | "cover_letter"
  | "qa_set"
  | "topic_set";

export interface ArtifactRef {
  id: string;
  createdAt: number;
}

export interface JobArtifacts {
  tailoredResumes: ArtifactRef[];
  coverLetters: ArtifactRef[];
  qaSets: ArtifactRef[];
  topicSets: ArtifactRef[];
}

// Maps an artifact kind to the table that owns that artifact, so we can verify
// the artifact exists and belongs to the user before linking it to a job.
const KIND_TABLE = {
  tailored_resume: resumes,
  cover_letter: coverLetters,
  qa_set: qaSets,
  topic_set: topicSets,
} as const;

export class ArtifactsRepository {
  constructor(private db: DrizzleD1) {}

  /** True if the artifact of `kind`/`artifactId` exists and is owned by user. */
  async artifactOwnedByUser(
    userId: string,
    kind: ArtifactKind,
    artifactId: string,
  ): Promise<boolean> {
    const table = KIND_TABLE[kind];
    const rows = await this.db
      .select({ id: table.id })
      .from(table)
      .where(and(eq(table.id, artifactId), eq(table.userId, userId)))
      .limit(1);
    return rows.length > 0;
  }

  /** Idempotent link of an artifact to a job (unique on job+kind+artifact). */
  async link(
    userId: string,
    jobId: string,
    kind: ArtifactKind,
    artifactId: string,
  ): Promise<void> {
    const existing = await this.db
      .select({ id: jobArtifacts.id })
      .from(jobArtifacts)
      .where(
        and(
          eq(jobArtifacts.jobId, jobId),
          eq(jobArtifacts.kind, kind),
          eq(jobArtifacts.artifactId, artifactId),
        ),
      )
      .limit(1);
    if (existing.length > 0) return;

    await this.db.insert(jobArtifacts).values({
      id: nanoid(),
      userId,
      jobId,
      kind,
      artifactId,
      createdAt: Date.now(),
    });
  }

  async findByJobId(userId: string, jobId: string): Promise<JobArtifacts> {
    const rows = await this.db
      .select()
      .from(jobArtifacts)
      .where(
        and(eq(jobArtifacts.jobId, jobId), eq(jobArtifacts.userId, userId)),
      )
      .orderBy(desc(jobArtifacts.createdAt));

    const out: JobArtifacts = {
      tailoredResumes: [],
      coverLetters: [],
      qaSets: [],
      topicSets: [],
    };
    for (const r of rows) {
      const ref: ArtifactRef = { id: r.artifactId, createdAt: r.createdAt };
      if (r.kind === "tailored_resume") out.tailoredResumes.push(ref);
      else if (r.kind === "cover_letter") out.coverLetters.push(ref);
      else if (r.kind === "qa_set") out.qaSets.push(ref);
      else if (r.kind === "topic_set") out.topicSets.push(ref);
    }
    return out;
  }
}
