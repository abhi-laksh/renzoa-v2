"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { linkedInUrlSchema, type LinkedInUrlValues } from "../lib/linkedin-url.schema";
import { cn } from "@/lib/utils";

export function LinkedInSyncSection() {
  const router = useRouter();
  const utils = trpc.useUtils();
  const [success, setSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LinkedInUrlValues>({
    resolver: zodResolver(linkedInUrlSchema),
  });

  const syncMut = trpc.linkedin.sync.useMutation({
    onSuccess({ resumeId }) {
      utils.resume.list.invalidate();
      setSuccess(resumeId);
      reset();
    },
  });

  const onSubmit = (values: LinkedInUrlValues) => {
    setSuccess(null);
    syncMut.mutate({ url: values.url });
  };

  return (
    <section className="rounded-xl border border-border bg-surface p-6">
      <h2 className="text-base font-semibold text-fg">Import from LinkedIn</h2>
      <p className="mt-1 text-sm text-muted">
        Paste your public LinkedIn profile URL to import your resume automatically.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-fg">LinkedIn URL</label>
          <input
            {...register("url")}
            type="url"
            placeholder="https://linkedin.com/in/yourname"
            className={cn(
              "w-full rounded-lg border px-3 py-2 text-sm bg-bg text-fg",
              "placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30",
              errors.url ? "border-red-400" : "border-border",
            )}
          />
          {errors.url && <p className="text-xs text-red-600">{errors.url.message}</p>}
        </div>

        {syncMut.error && (
          <p className="text-sm text-red-600">{syncMut.error.message}</p>
        )}

        {success && (
          <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            Resume imported successfully!{" "}
            <button
              type="button"
              onClick={() => router.push("/resumes")}
              className="underline"
            >
              View resumes
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting || syncMut.isPending}
          className={cn(
            "rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-fg",
            "transition hover:opacity-90 disabled:opacity-50",
          )}
        >
          {syncMut.isPending ? "Importing…" : "Import resume"}
        </button>
      </form>
    </section>
  );
}
