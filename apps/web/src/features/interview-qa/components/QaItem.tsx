import { useState } from "react";

interface QaItemData {
  question: string;
  answer: string;
  tags: string[];
}

export function QaItem({ item }: { item: QaItemData }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-[#2a1a10]/10 bg-white/60">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start justify-between gap-3 p-4 text-left"
      >
        <span className="font-medium text-[#2a1a10]">{item.question}</span>
        <span className="mt-0.5 shrink-0 text-xs text-[#2a1a10]/40">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="border-t border-[#2a1a10]/10 p-4">
          <p className="text-sm leading-relaxed text-[#2a1a10]/80">{item.answer}</p>
          {item.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[#5a3825]/10 px-2 py-0.5 font-mono text-[10px] text-[#5a3825]"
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
