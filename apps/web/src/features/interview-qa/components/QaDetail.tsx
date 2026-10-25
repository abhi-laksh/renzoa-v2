"use client";

import { trpc } from "@/lib/trpc/client";

interface Props {
  id: string;
}

export function QaDetail({ id }: Props) {
  const { data, isLoading, error } = trpc.interviewQa.get.useQuery({ id });

  if (isLoading) {
    return <div className="h-96 animate-pulse rounded-xl bg-[#fdf8ec]" />;
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error?.message ?? "Q&A set not found."}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] px-5 py-4">
        <p className="font-mono text-xs uppercase tracking-wider text-[#7a6553]">
          {data.strategy} · {data.itemCount} questions · {new Date(data.createdAt).toLocaleDateString()}
        </p>
      </div>

      <div className="space-y-3">
        {data.items.map((item, idx) => (
          <div key={idx} className="rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-5">
            <p className="font-medium text-[#2a1a10]">
              <span className="mr-2 font-mono text-xs text-[#c89a6a]">Q{idx + 1}</span>
              {item.question}
            </p>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#7a6553]">
              {item.answer}
            </p>
            {item.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#d9c9ad] bg-[#f6efe2] px-2.5 py-0.5 font-mono text-xs text-[#7a6553]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
