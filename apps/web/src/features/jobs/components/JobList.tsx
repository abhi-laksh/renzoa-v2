import { JobCard } from "./JobCard";

interface JobSummary {
  id: string;
  title: string;
  company: string;
  url: string | null;
  createdAt: number;
}

interface JobListProps {
  jobs: JobSummary[];
}

export function JobList({ jobs }: JobListProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {jobs.map((job) => (
        <JobCard key={job.id} {...job} />
      ))}
    </div>
  );
}
