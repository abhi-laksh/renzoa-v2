"use client";

import Link from "next/link";
import dayjs from "dayjs";
import { TINT } from "@/components/site/theme";

interface JobCardProps {
  id: string;
  title: string;
  company: string;
  url?: string | null;
  createdAt: number;
}

export function JobCard({ id, title, company, url, createdAt }: JobCardProps) {
  return (
    <Link
      href={`/jobs/${id}`}
      className="group flex flex-col gap-1.5 rounded-2xl border border-[#2a1a10]/10 bg-white/60 p-5 shadow-sm transition hover:border-[#5a3825]/30 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-[#2a1a10] group-hover:text-[#5a3825]">{title}</h3>
        <span className="shrink-0 font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/45">
          {dayjs(createdAt).format("MMM D")}
        </span>
      </div>
      <p className="text-sm text-[#2a1a10]/70">{company}</p>
      {url && (
        <p className="truncate font-mono text-xs text-[#5a3825]/60">{url}</p>
      )}
    </Link>
  );
}
