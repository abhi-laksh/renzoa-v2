"use client";

import { useState } from "react";

interface Props {
  question: string;
  answer: string;
  tags: string[];
  index: number;
}

export function QaItem({ question, answer, tags, index }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-[#d9c9ad] bg-white/60">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start gap-3 px-5 py-4 text-left"
      >
        <span className="shrink-0 mt-0.5 grid size-5 place-items-center rounded-full bg-[#5a3825]/10 font-mono text-[10px] text-[#5a3825]">
          {index + 1}
        </span>
        <span className="flex-1 text-sm font-medium text-[#2a1a10] leading-snug">{question}</span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden
          className={`shrink-0 mt-0.5 transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="M4 6l4 4 4-4" stroke="#5a3825" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="border-t border-[#d9c9ad] px-5 py-4 space-y-3">
          <p className="text-sm text-[#2a1a10]/75 leading-relaxed whitespace-pre-line">{answer}</p>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag, i) => (
                <span
                  key={i}
                  className="rounded-full border border-[#d9c9ad] px-2.5 py-0.5 text-xs text-[#2a1a10]/55"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
