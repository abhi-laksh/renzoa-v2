"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

export function LinkedInSyncForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const syncMutation = trpc.linkedin.sync.useMutation({
    onSuccess: ({ resumeId }) => {
      router.push(`/resumes/${resumeId}`);
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    syncMutation.mutate({ url });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="linkedin-url" className="block text-sm font-medium text-fg">
          LinkedIn profile URL
        </label>
        <p className="mt-0.5 text-xs text-muted">
          e.g. https://linkedin.com/in/your-handle
        </p>
        <input
          id="linkedin-url"
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://linkedin.com/in/your-handle"
          required
          className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg placeholder-muted focus:border-accent focus:outline-none"
        />
        {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
      </div>

      <button
        type="submit"
        disabled={syncMutation.isPending || !url.trim()}
        className="rounded-md px-4 py-2 text-sm font-medium text-primary-fg transition hover:opacity-90 disabled:opacity-50"
        style={{ background: "var(--primary)" }}
      >
        {syncMutation.isPending ? "Importing…" : "Import from LinkedIn"}
      </button>

      {syncMutation.isPending && (
        <p className="text-xs text-muted">
          This may take up to 30 seconds while we fetch your profile.
        </p>
      )}
    </form>
  );
}
