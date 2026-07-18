"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import dayjs from "dayjs";
import { trpc } from "@/lib/trpc/client";
import { QaTabs } from "@/features/interview-qa/components/QaTabs";
import { TopicList } from "@/features/concept-topics/components/TopicList";
import { cn } from "@/lib/utils";

const TABS = ["interview-qa", "concept-topics"] as const;
type Tab = (typeof TABS)[number];

const TAB_LABEL: Record<Tab, string> = {
  "interview-qa": "Interview Q&A",
  "concept-topics": "Concept Topics",
};

export default function ResumeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [tab, setTab] = useState<Tab>("interview-qa");

  const { data: resume, isLoading, error } = trpc.resume.get.useQuery({ id });

  if (isLoading) return <p className="text-sm text-[#2a1a10]/50">Loading…</p>;
  if (error) return <p className="text-sm text-red-600">{error.message}</p>;
  if (!resume) return null;

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <Link href="/resumes" className="text-sm text-[#2a1a10]/50 hover:text-[#2a1a10]">
          ← Resumes
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="font-serif text-3xl tracking-tight text-[#2a1a10]">
          {resume.name ?? "Untitled Resume"}
        </h1>
        <div className="mt-2 flex items-center gap-3">
          {resume.parseStatus && (
            <span className="rounded-full bg-[#5a3825]/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[#5a3825]">
              {resume.parseStatus}
            </span>
          )}
          <span className="text-xs text-[#2a1a10]/40">
            {dayjs.unix(resume.createdAt).format("D MMM YYYY")}
          </span>
        </div>
      </div>

      <div className="mb-6 flex gap-1 rounded-full bg-[#2a1a10]/5 p-1 w-fit">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "rounded-full px-5 py-2 text-sm font-medium transition",
              tab === t ? "bg-[#5a3825] text-white" : "text-[#2a1a10]/60 hover:text-[#2a1a10]",
            )}
          >
            {TAB_LABEL[t]}
          </button>
        ))}
      </div>

      <div>
        {tab === "interview-qa" && <QaTabs resumeId={id} />}
        {tab === "concept-topics" && <TopicList resumeId={id} />}
      </div>
    </div>
  );
}
