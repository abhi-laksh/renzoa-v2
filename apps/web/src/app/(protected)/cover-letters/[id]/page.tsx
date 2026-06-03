"use client";

import { use } from "react";
import Link from "next/link";
import { Mail, Trash2 } from "lucide-react";
import { useGet } from "@/features/cover-letter/hooks/useCoverLetters";
import { CoverLetterEditor } from "@/features/cover-letter/components/CoverLetterEditor";

function formatDate(ts: number): string {
  try {
    return new Date(ts).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function CoverLetterDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Next.js 16 ships params as a Promise to enable streaming. `use` unwraps it
  // inside this client component.
  const { id } = use(params);
  const query = useGet(id);

  if (query.isLoading) {
    return (
      <div className="mx-auto w-full max-w-4xl">
        <div className="h-8 w-48 animate-pulse rounded bg-surface" />
        <div className="mt-6 h-96 animate-pulse rounded-lg bg-surface" />
      </div>
    );
  }

  if (query.isError || !query.data) {
    const notFound = query.error?.data?.code === "NOT_FOUND";
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
        <div
          role="alert"
          className="rounded-lg border border-border bg-surface p-6 text-sm text-fg"
        >
          {notFound
            ? "This cover letter does not exist or was deleted."
            : `Could not load this cover letter. ${query.error?.message ?? ""}`}
        </div>
        <Link
          href="/cover-letters"
          className="inline-flex w-fit cursor-pointer items-center justify-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-fg transition-colors hover:text-primary"
        >
          Back to cover letters
        </Link>
      </div>
    );
  }

  const cl = query.data;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
      <header className="flex flex-col gap-4">
        <Link
          href="/cover-letters"
          className="inline-flex w-fit cursor-pointer items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-primary"
        >
          ← All cover letters
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-semibold text-fg">Cover letter</h1>
              <p className="mt-1 text-xs text-muted">
                <span className="capitalize">{cl.tone}</span> ·{" "}
                <span className="capitalize">{cl.strategy}</span> · Updated{" "}
                {formatDate(cl.updatedAt)}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled
            title="Delete is not wired yet"
            className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-medium text-muted opacity-60"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete
          </button>
        </div>
      </header>

      <CoverLetterEditor id={cl.id} initialBody={cl.body} />
    </div>
  );
}
