"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { QaList } from "@/features/interview-qa/components/QaList";
import { GenerateModal } from "@/features/interview-qa/components/GenerateModal";
import { cn } from "@/lib/utils";

export default function InterviewQaPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const router = useRouter();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-fg sm:text-3xl">
            Interview Q&A
          </h1>
          <p className="mt-1 text-sm text-muted">
            Practice tailored questions for each job description.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className={cn(
            "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-cta px-5 py-2.5 text-sm font-semibold text-white",
            "transition-opacity duration-150 ease-out cursor-pointer hover:opacity-90",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
          )}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Generate
        </button>
      </header>

      <QaList onGenerateClick={() => setModalOpen(true)} />

      <GenerateModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onGenerated={(id) => router.push(`/interview-qa/${id}`)}
      />
    </div>
  );
}
