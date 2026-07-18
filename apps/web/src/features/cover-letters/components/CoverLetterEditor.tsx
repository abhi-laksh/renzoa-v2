"use client";

import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc/client";

export function CoverLetterEditor({ id, initialBody }: { id: string; initialBody: string }) {
  const [body, setBody] = useState(initialBody);
  const [saved, setSaved] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const update = trpc.coverLetter.update.useMutation({
    onSuccess(data) {
      setBody(data.body);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    setBody(val);
    setSaved(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      update.mutate({ id, body: val });
    }, 1200);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#2a1a10]">Cover letter</p>
        {saved && <span className="text-xs text-green-600">Saved</span>}
        {update.isPending && <span className="text-xs text-[#2a1a10]/40">Saving…</span>}
      </div>
      <textarea
        value={body}
        onChange={handleChange}
        rows={24}
        className="w-full resize-y rounded-2xl border border-[#2a1a10]/15 bg-white/70 p-5 text-sm leading-relaxed text-[#2a1a10] focus:border-[#5a3825]/50 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/20"
      />
    </div>
  );
}
