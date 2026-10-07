"use client";

import Link from "next/link";
import { Badge, Card, EmptyState, ErrorState, LinkButton, LoadingState, PageHeader } from "@/components/app/ui";
import { trpc } from "@/lib/trpc/client";
import { formatDate } from "@/lib/utils";

const PREVIEW_CHARS = 150;

function preview(body: string) {
  const flat = body.replace(/\s+/g, " ").trim();
  return flat.length > PREVIEW_CHARS ? `${flat.slice(0, PREVIEW_CHARS)}…` : flat;
}

export default function CoverLettersPage() {
  const letters = trpc.coverLetter.list.useQuery();
  const items = letters.data ?? [];

  return (
    <>
      <PageHeader
        title="Cover Letters"
        description="Letters generated from your resume and a job."
        action={<LinkButton href="/cover-letters/new">+ New cover letter</LinkButton>}
      />

      {letters.isLoading ? (
        <LoadingState label="Loading cover letters…" />
      ) : letters.error ? (
        <ErrorState message={letters.error.message} />
      ) : items.length === 0 ? (
        <EmptyState
          message="No cover letters yet."
          action={<LinkButton href="/cover-letters/new">Generate one</LinkButton>}
        />
      ) : (
        <ul className="space-y-3">
          {items.map((letter) => (
            <li key={letter.id}>
              <Link href={`/cover-letters/${letter.id}`} className="block">
                <Card className="transition-shadow hover:shadow-md">
                  <p className="text-sm leading-relaxed text-[#2a1a10]/80">{preview(letter.body)}</p>
                  <div className="mt-3 flex items-center gap-2 text-xs text-[#2a1a10]/50">
                    <Badge>{letter.tone}</Badge>
                    <span>{formatDate(letter.createdAt)}</span>
                  </div>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
