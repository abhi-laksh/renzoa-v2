"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { trpc } from "@/lib/trpc/client";

const MAX_BODY_CHARS = 8000;

export default function EditCoverLetterPage() {
  const { id } = useParams<{ id: string }>();
  const { data: cl, isLoading } = trpc.coverLetter.get.useQuery({ id });
  const [body, setBody] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const updateMutation = trpc.coverLetter.update.useMutation({
    onSuccess() {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const currentBody = body ?? cl?.body ?? "";

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="h-80 animate-pulse rounded-2xl bg-[#2a1a10]/5" />
      </div>
    );
  }

  if (!cl) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-sm text-[#2a1a10]/50">Cover letter not found.</p>
        <Link href="/cover-letters" className="mt-3 block text-sm text-[#5a3825] underline">
          Back to cover letters
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6">
        <Link
          href={`/cover-letters/${id}`}
          className="text-sm text-[#2a1a10]/50 hover:text-[#2a1a10]"
        >
          ← Back to cover letter
        </Link>
        <h1 className="mt-4 font-serif text-2xl font-semibold tracking-tight text-[#2a1a10]">
          Edit cover letter
        </h1>
      </div>

      <div className="rounded-2xl border border-[#2a1a10]/10 bg-white/70 p-6">
        <textarea
          rows={20}
          value={currentBody}
          onChange={(e) => setBody(e.target.value)}
          maxLength={MAX_BODY_CHARS}
          className="w-full resize-y rounded-xl border border-[#2a1a10]/15 bg-white px-4 py-3 font-sans text-sm text-[#2a1a10] outline-none focus:border-[#5a3825]/50 focus:ring-2 focus:ring-[#5a3825]/10"
        />
        <div className="mt-2 flex items-center justify-between">
          <p className="text-xs text-[#2a1a10]/40">
            {currentBody.length} / {MAX_BODY_CHARS}
          </p>
          <div className="flex items-center gap-3">
            {saved && (
              <span className="text-xs text-green-600 font-medium">Saved!</span>
            )}
            <button
              onClick={() => {
                if (body !== null) {
                  updateMutation.mutate({ id, body });
                }
              }}
              disabled={updateMutation.isPending || body === null}
              className="rounded-full px-5 py-2 text-sm font-medium text-[#f5ecdc] disabled:opacity-60"
              style={{ background: "#5a3825" }}
            >
              {updateMutation.isPending ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}