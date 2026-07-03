import { and, desc, eq } from "drizzle-orm";
import type { DrizzleD1 } from "../../db/client";
import { tailoredResumes, coverLetters, qaSets, topicSets } from "../../db/schema";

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

export class ArtifactsRepository {
  constructor(private db: DrizzleD1) {}

  async findByJobId(userId: string, jobId: string): Promise<JobArtifacts> {
    const [trRows, clRows, qaRows, tsRows] = await Promise.all([
      this.db
        .select({ id: tailoredResumes.id, createdAt: tailoredResumes.createdAt })
        .from(tailoredResumes)
        .where(and(eq(tailoredResumes.userId, userId), eq(tailoredResumes.jobId, jobId)))
        .orderBy(desc(tailoredResumes.createdAt)),
      this.db
        .select({ id: coverLetters.id, createdAt: coverLetters.createdAt })
        .from(coverLetters)
        .where(and(eq(coverLetters.userId, userId), eq(coverLetters.jobId, jobId)))
        .orderBy(desc(coverLetters.createdAt)),
      this.db
        .select({ id: qaSets.id, createdAt: qaSets.createdAt })
        .from(qaSets)
        .where(and(eq(qaSets.userId, userId), eq(qaSets.jobId, jobId)))
        .orderBy(desc(qaSets.createdAt)),
      this.db
        .select({ id: topicSets.id, createdAt: topicSets.createdAt })
        .from(topicSets)
        .where(and(eq(topicSets.userId, userId), eq(topicSets.jobId, jobId)))
        .orderBy(desc(topicSets.createdAt)),
    ]);

    return {
      tailoredResumes: trRows,
      coverLetters: clRows,
      qaSets: qaRows,
      topicSets: tsRows,
    };
  }
}
