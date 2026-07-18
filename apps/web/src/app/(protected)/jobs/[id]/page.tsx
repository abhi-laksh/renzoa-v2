"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: job, isLoading, error } = trpc.jobs.get.useQuery({ jobId: id });
  const deleteMut = trpc.jobs.delete.useMutation({
    onSuccess() {
      router.push("/jobs");
    },
  });

  if (isLoading) return <p className="text-sm text-[#2a1a10]/50">Loading…</p>;
  if (error) return <p className="text-sm text-red-600">{error.message}</p>;
  if (!job) return null;

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <Link href="/jobs" className="text-sm text-[#2a1a10]/50 hover:text-[#2a1a10]">
          ← Jobs
        </Link>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl tracking-tight text-[#2a1a10]">{job.title}</h1>
          <p className="mt-1 text-lg text-[#2a1a10]/70">{job.company}</p>
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 text-sm text-[#5a3825] underline underline-offset-4"
            >
              {job.url}
            </a>
          )}
          <p className="mt-2 text-xs text-[#2a1a10]/40">
            Added {dayjs.unix(job.createdAt).format("D MMM YYYY")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (confirm("Delete this job?")) deleteMut.mutate({ jobId: id });
          }}
          className="shrink-0 rounded-lg border border-red-200 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50"
        >
          Delete
        </button>
      </div>

      <div className="mt-8 rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-6">
        <h2 className="mb-3 text-sm font-semibold text-[#2a1a10]">Job description</h2>
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#2a1a10]/80">
          {job.jdText}
        </pre>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <ArtifactSection
          title="Tailored resumes"
          items={job.tailoredResumes}
          linkPrefix="/resumes"
          generateHref={`/resumes?tailorForJob=${id}`}
        />
        <ArtifactSection
          title="Cover letters"
          items={job.coverLetters}
          linkPrefix="/cover-letters"
          generateHref={`/cover-letters/new?jobId=${id}`}
        />
      </div>
    </div>
  );
}

function ArtifactSection({
  title,
  items,
  linkPrefix,
  generateHref,
}: {
  title: string;
  items: { id: string; createdAt: number }[];
  linkPrefix: string;
  generateHref: string;
}) {
  return (
    <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-5">
      <h3 className="mb-3 text-sm font-semibold text-[#2a1a10]">{title}</h3>
      {items.length === 0 ? (
        <p className="text-xs text-[#2a1a10]/40">None yet.</p>
      ) : (
        <ul className="space-y-1">
          {items.map((it) => (
            <li key={it.id}>
              <Link
                href={`${linkPrefix}/${it.id}`}
                className="text-sm text-[#5a3825] underline underline-offset-4"
              >
                {dayjs.unix(it.createdAt).format("D MMM YYYY HH:mm")}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link
        href={generateHref}
        className="mt-4 inline-block text-xs font-medium text-[#5a3825] underline underline-offset-4"
      >
        Generate →
      </Link>
    </div>
  );
}
