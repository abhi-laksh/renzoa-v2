"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { trpc } from "@/lib/trpc/client";
import { useAuth } from "@/hooks/useAuth";

type LinkedInFormData = {
  url: string;
};

const LINKEDIN_RE = /^https:\/\/(www\.)?linkedin\.com\/in\/[^/]+\/?$/i;

export default function ProfilePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [syncResult, setSyncResult] = useState<{ resumeId: string; cached: boolean } | null>(null);

  const sync = trpc.linkedin.sync.useMutation({
    onSuccess(data) {
      setSyncResult(data);
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LinkedInFormData>();

  function onSubmit(values: LinkedInFormData) {
    setSyncResult(null);
    sync.mutate({ url: values.url });
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-serif text-3xl font-semibold text-[#2a1a10]">Profile</h1>

      {user && (
        <div className="mt-6 rounded-xl border border-[#d9c9ad] bg-[#fdf8ec] p-5">
          <div className="text-sm font-medium text-[#2a1a10]">{user.name}</div>
          <div className="mt-0.5 text-sm text-[#7a6553]">{user.email}</div>
        </div>
      )}

      <section className="mt-10">
        <h2 className="font-serif text-xl font-semibold text-[#2a1a10]">Import from LinkedIn</h2>
        <p className="mt-2 text-sm text-[#7a6553]">
          Paste your LinkedIn profile URL and we&apos;ll build a structured resume from your profile
          automatically.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#2a1a10]">LinkedIn profile URL</label>
            <input
              {...register("url", {
                required: "LinkedIn URL is required",
                validate: (v) =>
                  LINKEDIN_RE.test(v) ||
                  "Must be a valid LinkedIn profile URL (e.g. https://linkedin.com/in/yourname)",
              })}
              placeholder="https://linkedin.com/in/yourname"
              className="mt-1.5 w-full rounded-lg border border-[#d9c9ad] bg-[#fdf8ec] px-3.5 py-2.5 text-sm outline-none focus:border-[#5a3825] focus:ring-1 focus:ring-[#5a3825]"
            />
            {errors.url && <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>}
          </div>

          {sync.error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {sync.error.message}
            </div>
          )}

          {syncResult && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-sm font-medium text-emerald-800">
                Resume {syncResult.cached ? "loaded from cache" : "imported"} successfully!
              </p>
              <button
                type="button"
                onClick={() => router.push(`/resumes`)}
                className="mt-2 text-sm text-emerald-700 underline"
              >
                View your resumes →
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={sync.isPending}
            className="rounded-lg bg-[#5a3825] px-5 py-2.5 text-sm font-medium text-[#fdf8ec] transition hover:bg-[#3a2517] disabled:opacity-60"
          >
            {sync.isPending ? "Importing…" : "Import from LinkedIn"}
          </button>
        </form>
      </section>
    </div>
  );
}
