"use client";

import Link from "next/link";
import { Card, EmptyState, ErrorState, LinkButton, LoadingState, PageHeader } from "@/components/app/ui";
import { trpc } from "@/lib/trpc/client";
import { formatDate } from "@/lib/utils";

export default function JobsPage() {
  const jobs = trpc.jobs.list.useQuery({});
  const items = jobs.data?.items ?? [];

  return (
    <>
      <PageHeader
        title="Jobs"
        description="Job descriptions you're targeting."
        action={<LinkButton href="/jobs/new">+ New job</LinkButton>}
      />

      {jobs.isLoading ? (
        <LoadingState label="Loading jobs…" />
      ) : jobs.error ? (
        <ErrorState message={jobs.error.message} />
      ) : items.length === 0 ? (
        <EmptyState
          message="No jobs yet. Add your first job."
          action={<LinkButton href="/jobs/new">Add a job</LinkButton>}
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {items.map((job) => (
            <li key={job.id}>
              <Link href={`/jobs/${job.id}`} className="block">
                <Card className="h-full transition-shadow hover:shadow-md">
                  <h2 className="truncate font-medium text-[#2a1a10]">{job.title}</h2>
                  <p className="mt-0.5 truncate text-sm text-[#2a1a10]/70">{job.company}</p>
                  <p className="mt-3 text-xs text-[#2a1a10]/50">Added {formatDate(job.createdAt)}</p>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
