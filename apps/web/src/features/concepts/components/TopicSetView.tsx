"use client";

import { useCallback, useState } from "react";
import { Copy, Lightbulb } from "lucide-react";

export interface TopicSetViewProps {
  topics: string[];
  /** Optional grouping by section. If absent, all topics render in one grid. */
  groups?: Array<{ label: string; topics: string[] }>;
  /** Optional click handler — receives the clicked topic. */
  onTopicClick?: (topic: string) => void;
}

function TopicPill({
  topic,
  onClick,
  expanded,
}: {
  topic: string;
  onClick: () => void;
  expanded: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={expanded}
      className={[
        "inline-flex min-h-[36px] cursor-pointer items-center rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200",
        "focus:outline-none focus-visible:ring-4 focus-visible:ring-[#6366F1]/30",
        expanded
          ? "border-[#6366F1] bg-[#6366F1] text-white"
          : "border-transparent bg-[#818CF8]/20 text-[#1E1B4B] hover:bg-[#6366F1] hover:text-white",
      ].join(" ")}
    >
      {topic}
    </button>
  );
}

export function TopicSetView({ topics, groups, onTopicClick }: TopicSetViewProps) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const toggle = useCallback(
    (topic: string) => {
      setExpanded((cur) => (cur === topic ? null : topic));
      onTopicClick?.(topic);
    },
    [onTopicClick],
  );

  const handleCopyAll = useCallback(async () => {
    const text = topics.join("\n");
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      }
    } catch {
      // Silent fail — clipboard may be denied in insecure contexts.
    }
  }, [topics]);

  if (topics.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-[#C7D2FE] bg-white px-6 py-10">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF2FF] text-[#6366F1]">
          <Lightbulb className="h-6 w-6" aria-hidden />
        </div>
        <p className="text-base font-semibold text-[#1E1B4B]">
          No topics to display
        </p>
        <p className="text-sm text-[#64748B]">
          Topics are produced when the set is generated. Try generating again.
        </p>
      </div>
    );
  }

  const sections =
    groups && groups.length > 0
      ? groups
      : [{ label: "All topics", topics }];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[#1E1B4B]">
          {topics.length} topics
        </p>
        <button
          type="button"
          onClick={handleCopyAll}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#C7D2FE] bg-white px-4 py-2 text-sm font-semibold text-[#4338CA] transition-colors duration-200 hover:bg-[#EEF2FF] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#6366F1]/30"
        >
          <Copy className="h-4 w-4" aria-hidden />
          {copied ? "Copied" : "Copy all"}
        </button>
      </div>

      {sections.map((section) => (
        <section key={section.label} className="flex flex-col gap-3">
          {sections.length > 1 && (
            <h3 className="text-sm font-semibold uppercase tracking-wide text-[#64748B]">
              {section.label}
            </h3>
          )}
          <div className="flex flex-wrap gap-2" role="list">
            {section.topics.map((topic) => (
              <div key={`${section.label}:${topic}`} role="listitem">
                <TopicPill
                  topic={topic}
                  onClick={() => toggle(topic)}
                  expanded={expanded === topic}
                />
              </div>
            ))}
          </div>
        </section>
      ))}

      {expanded && (
        <div
          aria-live="polite"
          className="rounded-xl border border-[#C7D2FE] bg-white p-5"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-[#6366F1]">
            Selected topic
          </p>
          <p className="mt-2 text-lg font-semibold text-[#1E1B4B]">{expanded}</p>
          <p className="mt-2 text-sm text-[#64748B]">
            Detail content is not yet attached to topics. This card will show
            references and study notes once the API exposes them.
          </p>
        </div>
      )}
    </div>
  );
}
