import { Lightbulb } from "lucide-react";
import { GenerateForm } from "@/features/concepts/components/GenerateForm";
import { TopicSetList } from "@/features/concepts/components/TopicSetList";

export const dynamic = "force-dynamic";

export default function ConceptsPage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-12">
      <header className="flex flex-col gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF2FF] text-[#6366F1]">
          <Lightbulb className="h-6 w-6" aria-hidden />
        </div>
        <h1 className="text-3xl font-bold text-[#1E1B4B]">Concepts</h1>
        <p className="max-w-2xl text-sm text-[#475569]">
          Generate the canonical topic set for a resume against a target job.
          Use the topics to focus your interview prep and resume tailoring.
        </p>
      </header>

      <section
        aria-labelledby="generate-heading"
        className="flex flex-col gap-5 rounded-xl border border-[#E2E8F0] bg-white p-6"
      >
        <div className="flex flex-col gap-1">
          <h2
            id="generate-heading"
            className="text-lg font-semibold text-[#1E1B4B]"
          >
            Generate topics
          </h2>
          <p className="text-sm text-[#64748B]">
            Pick a resume and a job, then choose a strategy.
          </p>
        </div>
        <GenerateForm />
      </section>

      <section aria-labelledby="list-heading" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2
            id="list-heading"
            className="text-lg font-semibold text-[#1E1B4B]"
          >
            Your topic sets
          </h2>
        </div>
        <TopicSetList />
      </section>
    </main>
  );
}
