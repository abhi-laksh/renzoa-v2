"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

export default function NewJobPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const createJob = trpc.jobs.create.useMutation({
    onSuccess: (result) => {
      router.push(`/jobs/${result.jobId}`);
    },
    onError: (e) => {
      setError(e.message);
    },
  });

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const title = (fd.get("title") as string).trim();
    const company = (fd.get("company") as string).trim();
    const jdText = (fd.get("jdText") as string).trim();
    const url = (fd.get("url") as string).trim();
    if (!title || !company || !jdText) {
      setError("Title, company, and job description are required.");
      return;
    }
    setError(null);
    createJob.mutate({ title, company, jdText, url: url || undefined });
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-semibold mb-8">Add job</h1>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="title" className="block text-sm font-medium mb-1.5">
            Job title
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            placeholder="e.g. Senior Software Engineer"
            className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-400"
          />
        </div>
        <div>
          <label htmlFor="company" className="block text-sm font-medium mb-1.5">
            Company
          </label>
          <input
            id="company"
            name="company"
            type="text"
            required
            placeholder="e.g. Acme Corp"
            className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-400"
          />
        </div>
        <div>
          <label htmlFor="url" className="block text-sm font-medium mb-1.5">
            Job URL <span className="text-neutral-400 font-normal">(optional)</span>
          </label>
          <input
            id="url"
            name="url"
            type="url"
            placeholder="https://..."
            className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-400"
          />
        </div>
        <div>
          <label htmlFor="jdText" className="block text-sm font-medium mb-1.5">
            Job description
          </label>
          <textarea
            id="jdText"
            name="jdText"
            rows={12}
            required
            placeholder="Paste the full job description here…"
            className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-400 resize-y"
          />
        </div>
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        )}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={createJob.isPending}
            className="rounded-md bg-neutral-900 dark:bg-white px-4 py-2 text-sm font-medium text-white dark:text-neutral-900 hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {createJob.isPending ? "Saving…" : "Save job"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-md border border-neutral-300 dark:border-neutral-700 px-4 py-2 text-sm font-medium hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
