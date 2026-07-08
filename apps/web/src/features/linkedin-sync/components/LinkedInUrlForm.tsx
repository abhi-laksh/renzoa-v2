"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { linkedInUrlFormSchema, type LinkedInUrlFormValues } from "../lib/linkedin-url.schema";

const inputClass =
  "w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 transition";

export function LinkedInUrlForm() {
  const router = useRouter();
  const utils = trpc.useUtils();
  const [result, setResult] = useState<{ resumeId: string; cached: boolean } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LinkedInUrlFormValues>({
    resolver: standardSchemaResolver(linkedInUrlFormSchema),
  });

  const sync = trpc.linkedin.sync.useMutation({
    onSuccess(data) {
      setResult(data);
    },
  });

  async function onSubmit(values: LinkedInUrlFormValues) {
    setResult(null);
    await sync.mutateAsync({ url: values.url });
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit(onSubmit)} className="flex gap-3">
        <div className="flex-1">
          <input
            {...register("url")}
            className={inputClass}
            placeholder="https://linkedin.com/in/your-handle"
            type="url"
          />
          {errors.url && (
            <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>
          )}
        </div>
        <button
          type="submit"
          disabled={sync.isPending}
          className="shrink-0 rounded-lg bg-[var(--primary)] px-5 py-2 text-sm font-semibold text-[var(--primary-fg)] transition hover:opacity-90 disabled:opacity-60"
        >
          {sync.isPending ? "Syncing…" : "Sync"}
        </button>
      </form>

      {sync.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">
          {sync.error.message}
        </p>
      )}

      {result && (
        <div className="rounded-lg bg-green-50 px-4 py-3 text-sm">
          <p className="font-medium text-green-800">
            {result.cached ? "Loaded from cache" : "Successfully synced!"}
          </p>
          <p className="mt-0.5 text-green-700">
            Resume saved.{" "}
            <button
              type="button"
              className="underline underline-offset-2"
              onClick={() => router.push(`/resumes`)}
            >
              View resumes
            </button>
          </p>
        </div>
      )}
    </div>
  );
}
