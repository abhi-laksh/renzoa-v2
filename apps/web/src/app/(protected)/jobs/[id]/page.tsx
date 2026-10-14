import Link from "next/link";
import { notFound } from "next/navigation";
import { createServerTrpc } from "@/lib/trpc/server";
import { DeleteJobButton } from "./DeleteJobButton";

export const dynamic = "force-dynamic";

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trpc = await createServerTrpc();

  let job: Awaited<ReturnType<typeof trpc.jobs.get.query>> | null = null;
  try {
    job = await trpc.jobs.get.query({ jobId: id });
  } catch {
    notFound();
  }

  if (!job) notFound();

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <Link
            href="/jobs"
            className="text-xs text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 mb-3 inline-block"
          >
            ← Jobs
          </Link>
          <h1 className="text-2xl font-semibold">{job.title}</h1>
          <p className="text-neutral-500 text-sm mt-1">{job.company}</p>
        </div>
        <DeleteJobButton jobId={job.id} />
      </div>

      {job.url && (
        <a
          href={job.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-blue-600 dark:text-blue-400 underline underline-offset-2 mb-6 block"
        >
          View original posting
        </a>
      )}

      <div className="mb-8">
        <h2 className="text-sm font-medium mb-3">Job description</h2>
        <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 p-4 text-sm whitespace-pre-wrap leading-relaxed text-neutral-700 dark:text-neutral-300 max-h-[500px] overflow-y-auto">
          {job.jdText}
        </div>
      </div>

      <div className="flex gap-3">
        <Link
          href={`/resumes`}
          className="rounded-md bg-neutral-900 dark:bg-white px-4 py-2 text-sm font-medium text-white dark:text-neutral-900 hover:opacity-90 transition-opacity"
        >
          Tailor a resume →
        </Link>
      </div>
    </div>
  );
}
