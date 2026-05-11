import type { DrizzleD1 } from "../../db/client";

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
  constructor(private _db: DrizzleD1) {}

  async findByJobId(_userId: string, _jobId: string): Promise<JobArtifacts> {
    return {
      tailoredResumes: [],
      coverLetters: [],
      qaSets: [],
      topicSets: [],
    };
  }
}
