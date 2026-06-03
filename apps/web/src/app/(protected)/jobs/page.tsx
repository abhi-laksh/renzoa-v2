"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus } from "lucide-react";
import { JobsList } from "@/features/jobs/components/JobsList";
import { NewJobModal } from "@/features/jobs/components/NewJobModal";

export const dynamic = "force-dynamic";

export default function JobsPage() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <header className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-[var(--fg)]">Jobs</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Saved job descriptions used to tailor resumes, cover letters, and prep notes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md bg-[var(--cta)] px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cta)] focus-visible:ring-offset-2"
        >
          <Plus size={16} aria-hidden />
          New job
        </button>
      </header>

      <JobsList onNewJob={() => setOpen(true)} />

      <NewJobModal
        open={open}
        onClose={() => setOpen(false)}
        onCreated={(jobId) => {
          setOpen(false);
          router.push(`/jobs/${jobId}`);
        }}
      />
    </main>
  );
}
