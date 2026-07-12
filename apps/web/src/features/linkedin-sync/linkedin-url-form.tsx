"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

interface FormValues {
  url: string;
}

const LINKEDIN_RE = /^https:\/\/(www\.)?linkedin\.com\/in\/[A-Za-z0-9\-_%]+\/?$/;

export function LinkedInUrlForm() {
  const [lastResult, setLastResult] = useState<{ resumeId: string; cached: boolean } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ defaultValues: { url: "" } });

  const syncMut = trpc.linkedin.sync.useMutation({
    onSuccess(data) {
      setLastResult(data);
      reset();
    },
  });

  async function onSubmit(values: FormValues) {
    setLastResult(null);
    await syncMut.mutateAsync({ url: values.url });
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <input
            {...register("url", {
              required: "LinkedIn URL is required",
              pattern: {
                value: LINKEDIN_RE,
                message: "Must be https://linkedin.com/in/<handle>",
              },
            })}
            placeholder="https://linkedin.com/in/your-handle"
            className="w-full rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10] placeholder-[#2a1a10]/35 outline-none transition focus:border-[#5a3825]/60 focus:ring-2 focus:ring-[#5a3825]/10"
          />
          {errors.url && (
            <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>
          )}
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="shrink-0 rounded-xl px-5 py-2.5 text-sm font-medium text-[#f5ecdc] transition hover:opacity-90 disabled:opacity-50"
          style={{ background: TINT }}
        >
          {isSubmitting ? "Importing…" : "Import"}
        </button>
      </form>

      {syncMut.error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {syncMut.error.message.includes("INVALID_URL")
            ? "Invalid LinkedIn URL. Use https://linkedin.com/in/<handle>."
            : syncMut.error.message.includes("RATE_LIMIT")
            ? "Too many requests. Please wait a moment and try again."
            : syncMut.error.message.includes("PRIVATE")
            ? "This LinkedIn profile is private and cannot be imported."
            : syncMut.error.message}
        </div>
      )}

      {lastResult && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>
            Resume imported successfully{lastResult.cached ? " (from cache)" : ""}.{" "}
            <span className="font-mono text-[10px] uppercase tracking-widest text-emerald-600">
              ID: {lastResult.resumeId.slice(0, 8)}
            </span>
          </span>
        </div>
      )}
    </div>
  );
}
