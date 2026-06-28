import { and, eq } from "drizzle-orm";
import type { DrizzleD1 } from "../../db/client";
import { coverLetters, qaSets, tailoredResumes, topicSets } from "../../db/schema";
import type { ArtifactKind } from "./schema";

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
    const [tailoredResumeRows, coverLetterRows, qaSetRows, topicSetRows] = await Promise.all([
      this.db
        .select({ id: tailoredResumes.id, createdAt: tailoredResumes.createdAt })
        .from(tailoredResumes)
        .where(and(eq(tailoredResumes.userId, userId), eq(tailoredResumes.jobId, jobId))),
      this.db
        .select({ id: coverLetters.id, createdAt: coverLetters.createdAt })
        .from(coverLetters)
        .where(and(eq(coverLetters.userId, userId), eq(coverLetters.jobId, jobId))),
      this.db
        .select({ id: qaSets.id, createdAt: qaSets.createdAt })
        .from(qaSets)
        .where(and(eq(qaSets.userId, userId), eq(qaSets.jobId, jobId))),
      this.db
        .select({ id: topicSets.id, createdAt: topicSets.createdAt })
        .from(topicSets)
        .where(and(eq(topicSets.userId, userId), eq(topicSets.jobId, jobId))),
    ]);

    return {
      tailoredResumes: tailoredResumeRows,
      coverLetters: coverLetterRows,
      qaSets: qaSetRows,
      topicSets: topicSetRows,
    };
  }

  async exists(
    userId: string,
    jobId: string,
    kind: ArtifactKind,
    artifactId: string,
  ): Promise<boolean> {
    switch (kind) {
      case "tailored_resume": {
        const rows = await this.db
          .select({ id: tailoredResumes.id })
          .from(tailoredResumes)
          .where(
            and(
              eq(tailoredResumes.id, artifactId),
              eq(tailoredResumes.userId, userId),
              eq(tailoredResumes.jobId, jobId),
            ),
          )
          .limit(1);
        return rows.length > 0;
      }
      case "cover_letter": {
        const rows = await this.db
          .select({ id: coverLetters.id })
          .from(coverLetters)
          .where(
            and(
              eq(coverLetters.id, artifactId),
              eq(coverLetters.userId, userId),
              eq(coverLetters.jobId, jobId),
            ),
          )
          .limit(1);
        return rows.length > 0;
      }
      case "qa_set": {
        const rows = await this.db
          .select({ id: qaSets.id })
          .from(qaSets)
          .where(
            and(eq(qaSets.id, artifactId), eq(qaSets.userId, userId), eq(qaSets.jobId, jobId)),
          )
          .limit(1);
        return rows.length > 0;
      }
      case "topic_set": {
        const rows = await this.db
          .select({ id: topicSets.id })
          .from(topicSets)
          .where(
            and(
              eq(topicSets.id, artifactId),
              eq(topicSets.userId, userId),
              eq(topicSets.jobId, jobId),
            ),
          )
          .limit(1);
        return rows.length > 0;
      }
    }
  }
}
