"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Badge, BackLink, Card, ErrorState, LoadingState, PageHeader } from "@/components/app/ui";
import { trpc } from "@/lib/trpc/client";
import { formatDate } from "@/lib/utils";

export default function CoverLetterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const letter = trpc.coverLetter.get.useQuery({ id }, { enabled: !!id });

  if (letter.isLoading) return <LoadingState label="Loading cover letter…" />;
  if (letter.error || !letter.data) {
    return (
      <>
        <BackLink href="/cover-letters" label="Cover Letters" />
        <ErrorState message={letter.error?.message ?? "Cover letter not found"} />
      </>
    );
  }

  const data = letter.data;

  return (
    <>
      <BackLink href="/cover-letters" label="Cover Letters" />
      <PageHeader title="Cover letter" description={`Created ${formatDate(data.createdAt)}`} />

      <dl className="mb-6 grid gap-3 text-sm sm:grid-cols-3">
        <div className="min-w-0">
          <dt className="text-xs text-[#2a1a10]/50">Resume</dt>
          <dd className="truncate font-mono text-[13px]">{data.resumeId}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs text-[#2a1a10]/50">Job</dt>
          <dd className="truncate font-mono text-[13px]">
            <Link href={`/jobs/${data.jobId}`} className="text-[#5a3825] underline underline-offset-2">
              {data.jobId}
            </Link>
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#2a1a10]/50">Tone</dt>
          <dd>
            <Badge>{data.tone}</Badge>
          </dd>
        </div>
      </dl>

      <Card className="p-6 sm:p-8">
        <div className="whitespace-pre-wrap break-words font-serif text-[15px] leading-7">{data.body}</div>
      </Card>
    </>
  );
}
