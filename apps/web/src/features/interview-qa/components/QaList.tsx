"use client";

import { trpc } from "@/lib/trpc/client";
import { QaItem } from "./QaItem";

interface Props {
  qaSetId: string;
}

export function QaList({ qaSetId }: Props) {
  const { data, isLoading, error } = trpc.interviewQa.get.useQuery({ id: qaSetId });

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-14 animate-pulse rounded-xl bg-[#2a1a10]/8" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-sm text-red-600">{error.message}</p>
    );
  }

  if (!data?.items.length) {
    return <p className="text-sm text-[#2a1a10]/50">No questions in this set.</p>;
  }

  return (
    <div className="space-y-2">
      {data.items.map((item, i) => (
        <QaItem
          key={i}
          index={i}
          question={item.question}
          answer={item.answer}
          tags={item.tags}
        />
      ))}
    </div>
  );
}
