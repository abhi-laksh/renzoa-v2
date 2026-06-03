"use client";

import { useState } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export interface QaItem {
  question: string;
  answer: string;
  tags?: string[];
}

export interface QaSetViewProps {
  items: QaItem[];
}

export function QaSetView({ items }: QaSetViewProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (items.length === 0) {
    return (
      <p className="rounded-lg border border-border bg-surface px-4 py-6 text-sm text-muted">
        This set has no questions.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {items.map((item, index) => (
        <QaAccordionItem
          key={index}
          index={index}
          item={item}
          isOpen={openIndex === index}
          onToggle={() =>
            setOpenIndex((current) => (current === index ? null : index))
          }
        />
      ))}
    </ul>
  );
}

function QaAccordionItem({
  index,
  item,
  isOpen,
  onToggle,
}: {
  index: number;
  item: QaItem;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const buttonId = `qa-trigger-${index}`;
  const regionId = `qa-panel-${index}`;
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    const text = `Q: ${item.question}\n\nA: ${item.answer}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be blocked; quietly ignore.
    }
  };

  return (
    <li className="overflow-hidden rounded-lg border border-border bg-surface">
      <h3>
        <button
          id={buttonId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={regionId}
          onClick={onToggle}
          className={cn(
            "flex w-full min-h-11 items-center justify-between gap-3 px-5 py-4 text-left text-sm font-semibold text-fg",
            "transition-colors duration-150 ease-out cursor-pointer hover:bg-bg",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset",
          )}
        >
          <span className="flex flex-1 items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary"
            >
              {index + 1}
            </span>
            <span className="leading-snug">{item.question}</span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "h-5 w-5 shrink-0 text-muted transition-transform duration-150 ease-out",
              isOpen && "rotate-180 text-primary",
            )}
          />
        </button>
      </h3>

      {isOpen && (
        <div
          id={regionId}
          role="region"
          aria-labelledby={buttonId}
          className="flex flex-col gap-3 border-t border-border px-5 py-4"
        >
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-fg">
            {item.answer}
          </p>

          {item.tags && item.tags.length > 0 && (
            <ul className="flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <li
                  key={tag}
                  className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
                >
                  {tag}
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={onCopy}
              aria-live="polite"
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-xs font-medium text-fg",
                "transition-colors duration-150 ease-out cursor-pointer hover:border-primary hover:text-primary",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
              )}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
