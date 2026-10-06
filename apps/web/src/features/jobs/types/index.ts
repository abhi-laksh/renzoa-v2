export type JobSummary = {
  id: string;
  title: string;
  company: string;
  url: string | null;
  createdAt: number;
};

export type JobArtifactRef = {
  id: string;
  createdAt: number;
};

export type JobDetail = JobSummary & {
  jdText: string;
  tailoredResumes: JobArtifactRef[];
  coverLetters: JobArtifactRef[];
  qaSets: JobArtifactRef[];
  topicSets: JobArtifactRef[];
};
