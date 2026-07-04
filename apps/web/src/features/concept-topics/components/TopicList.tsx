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
        <TopicSetDetail key={set.id} topicSetId={set.id} createdAt={set.createdAt} />
      ))}
    </div>
  );
}

function TopicSetDetail({ topicSetId, createdAt }: { topicSetId: string; createdAt: number }) {
  const { data, isLoading } = trpc.concepts.get.useQuery({ id: topicSetId });

  const date = new Date(createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  if (isLoading || !data) {
    return (
      <div>
        <p className="mb-2 text-xs text-[#2a1a10]/45">{date}</p>
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-5 w-16 animate-pulse rounded-full bg-[#2a1a10]/8" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-2 text-xs text-[#2a1a10]/45">
        {data.topicCount} topics · {date}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {data.topics.map((topic, i) => (
          <span
            key={i}
            className="rounded-full border border-[#d9c9ad] bg-white/60 px-2.5 py-0.5 text-xs text-[#2a1a10]/70"
          >
            {topic}
          </span>
        ))}
      </div>
    </div>
  );
}
