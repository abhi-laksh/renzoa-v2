"use client";

import { trpc } from "@/lib/trpc/client";

interface Props {
  resumeId?: string;
  jobId?: string;
}

export function TopicList({ resumeId, jobId }: Props) {
  const { data, isLoading, error } = trpc.concepts.list.useQuery({ resumeId, jobId });

  if (isLoading) {
    return (
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-6 w-20 animate-pulse rounded-full bg-[#2a1a10]/8" />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-red-600">{error.message}</p>;
  }

  if (!data?.length) {
    return <p className="text-sm text-[#2a1a10]/50">No concept topics extracted yet.</p>;
  }

  return (
    <div className="space-y-4">
      {data.map((set) => (
        <div key={set.id}>
          <p className="mb-2 text-xs text-[#2a1a10]/45">
            {set.topicCount} topics · {new Date(set.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </p>
          <TopicSetTopics topicSetId={set.id} />
        </div>
      ))}
    </div>
  );
}

function TopicSetTopics({ topicSetId }: { topicSetId: string }) {
  void topicSetId;
  return <p className="text-xs text-[#2a1a10]/40 italic">Topic details loading…</p>;
}
