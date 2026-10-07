"use client";

import { useParams, useRouter } from "next/navigation";
import { BackLink, Button, Card, ErrorState, LoadingState, PageHeader } from "@/components/app/ui";
import { trpc } from "@/lib/trpc/client";
import { formatDate } from "@/lib/utils";

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const utils = trpc.useUtils();

  const job = trpc.jobs.get.useQuery({ jobId: id }, { enabled: !!id });
  const deleteJob = trpc.jobs.delete.useMutation({
    async onSuccess() {
      await utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  const onDelete = () => {
    if (window.confirm("Delete this job? This cannot be undone.")) {
      deleteJob.mutate({ jobId: id });
    }
  };

  if (job.isLoading) return <LoadingState label="Loading job…" />;
  if (job.error || !job.data) {
    return (
      <>
        <BackLink href="/jobs" label="Jobs" />
        <ErrorState message={job.error?.message ?? "Job not found"} />
      </>
    );
  }

  const data = job.data;
  const artifacts = [
    { label: "Tailored resumes", count: data.tailoredResumes.length },
    { label: "Cover letters", count: data.coverLetters.length },
    { label: "Interview Q&A sets", count: data.qaSets.length },
    { label: "Topic sets", count: data.topicSets.length },
  ];

  return (
    <>
      <BackLink href="/jobs" label="Jobs" />
      <PageHeader
        title={data.title}
        description={`${data.company} · Added ${formatDate(data.createdAt)}`}
        action={
          <Button variant="danger" onClick={onDelete} disabled={deleteJob.isPending}>
            {deleteJob.isPending ? "Deleting…" : "Delete"}
          </Button>
        }
      />

      {deleteJob.error ? (
        <div className="mb-4">
          <ErrorState message={deleteJob.error.message} />
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {artifacts.map((a) => (
          <Card key={a.label} className="p-4">
            <p className="text-2xl font-semibold tabular-nums">{a.count}</p>
            <p className="mt-0.5 text-xs text-[#2a1a10]/60">{a.label}</p>
          </Card>
        ))}
      </div>

      {data.url ? (
        <p className="mt-6 text-sm">
          <span className="text-[#2a1a10]/60">Posting: </span>
          <a
            href={data.url}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all text-[#5a3825] underline underline-offset-2 hover:text-[#2a1a10]"
          >
            {data.url}
          </a>
        </p>
      ) : null}

      <Card className="mt-6">
        <h2 className="mb-3 text-sm font-medium text-[#2a1a10]/70">Job description</h2>
        <div className="whitespace-pre-wrap break-words text-sm leading-relaxed">{data.jdText}</div>
      </Card>
    </>
  );
}
