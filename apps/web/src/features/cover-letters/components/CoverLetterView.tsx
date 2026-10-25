"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";

interface Props {
  id: string;
}

export function CoverLetterView({ id }: Props) {
  const { data, isLoading, error } = trpc.coverLetter.get.useQuery({ id });
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState("");
  const utils = trpc.useUtils();

  const updateMut = trpc.coverLetter.update.useMutation({
    onSuccess(updated) {
      utils.coverLetter.get.invalidate({ id });
      setEditing(false);
      setBody(updated.body);
    },
  });

  if (isLoading) {
    return <div className="h-96 animate-pulse rounded-xl bg-[#fdf8ec]" />;
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error?.message ?? "Cover letter not found."}
      </div>
    );
  }

  function startEdit() {
    setBody(data!.body);
    setEditing(true);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] px-5 py-4">
        <div className="font-mono text-xs uppercase tracking-wider text-[#7a6553]">
          {data.tone} · {data.strategy} · {new Date(data.createdAt).toLocaleDateString()}
        </div>
        <button
          type="button"
          onClick={editing ? () => setEditing(false) : startEdit}
          className="rounded-lg border border-[#d9c9ad] px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-[#7a6553] transition hover:border-[#5a3825] hover:text-[#5a3825]"
        >
          {editing ? "Discard" : "Edit"}
        </button>
      </div>

      <div className="rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-6">
        {editing ? (
          <div className="space-y-4">
            <textarea
              rows={24}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full resize-y rounded-lg border border-[#d9c9ad] bg-[#f6efe2] px-4 py-3 font-mono text-sm text-[#2a1a10] outline-none transition focus:border-[#5a3825] focus:ring-1 focus:ring-[#5a3825]/30"
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg border border-[#d9c9ad] px-4 py-2 text-sm text-[#7a6553] transition hover:border-[#5a3825] hover:text-[#5a3825]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => updateMut.mutate({ id, body })}
                disabled={updateMut.isPending}
                className="flex-1 rounded-lg bg-[#5a3825] px-5 py-2 text-sm font-semibold text-[#fdf8ec] transition hover:opacity-90 disabled:opacity-40"
              >
                {updateMut.isPending ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        ) : (
          <p className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-[#2a1a10]">
            {data.body}
          </p>
        )}
      </div>
    </div>
  );
}
