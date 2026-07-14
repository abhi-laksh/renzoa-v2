"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { trpc } from "@/lib/trpc/client";
import { useAuth } from "@/hooks/useAuth";
import { TINT } from "@/components/site/theme";

const LINKEDIN_RE = /^https:\/\/(www\.)?linkedin\.com\/in\/[A-Za-z0-9\-_%]+\/?$/;

interface LinkedInFormValues {
  url: string;
}

function LinkedInSyncForm() {
  const utils = trpc.useUtils();
  const [syncResult, setSyncResult] = useState<{ resumeId?: string; message?: string } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<LinkedInFormValues>();

  const syncMut = trpc.linkedin.sync.useMutation({
    onSuccess(data) {
      setSyncResult({ resumeId: data.resumeId, message: "LinkedIn profile synced successfully." });
      utils.resume.list.invalidate();
      reset();
    },
    onError(err) {
      setSyncResult({ message: err.message });
    },
  });

  function onSubmit(values: LinkedInFormValues) {
    setSyncResult(null);
    syncMut.mutate({ url: values.url });
  }

  return (
    <div className="rounded-2xl border border-[#d9c9ad] bg-white/70 p-6">
      <div className="font-mono text-[10px] uppercase tracking-widest text-[#7a6553] mb-1">LinkedIn import</div>
      <p className="text-sm text-[#7a6553] mb-5">
        Paste your public LinkedIn profile URL. We&apos;ll extract your experience, education, and skills.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <label className="block">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#7a6553]">LinkedIn profile URL</span>
          <input
            {...register("url", {
              required: "Required",
              pattern: { value: LINKEDIN_RE, message: "Must be a valid linkedin.com/in/… URL" },
            })}
            type="url"
            placeholder="https://linkedin.com/in/yourname"
            className="mt-1.5 w-full rounded-xl border border-[#d9c9ad] bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#c8b89a] focus:border-[#5a3825] focus:outline-none"
          />
          {errors.url && <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>}
        </label>

        {syncResult && (
          <div
            className={`rounded-xl border p-3 text-sm ${
              syncResult.resumeId
                ? "border-green-200 bg-green-50 text-green-800"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {syncResult.message}
            {syncResult.resumeId && (
              <a
                href={`/resumes/${syncResult.resumeId}`}
                className="ml-2 font-medium underline"
              >
                View resume →
              </a>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={syncMut.isPending}
          className="rounded-full px-6 py-2.5 text-sm font-semibold text-[#fdf8ec] transition hover:opacity-90 disabled:opacity-60"
          style={{ background: TINT }}
        >
          {syncMut.isPending ? "Syncing…" : "Sync LinkedIn"}
        </button>
      </form>
    </div>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold text-[#2a1a10]">Profile</h1>
      <p className="mt-1 text-sm text-[#7a6553]">Manage your account and import data.</p>

      {/* account info */}
      <div className="mt-8 rounded-2xl border border-[#d9c9ad] bg-white/70 p-6">
        <div className="font-mono text-[10px] uppercase tracking-widest text-[#7a6553] mb-4">Account</div>
        <div className="flex items-center gap-4">
          {user?.picture ? (
            <img
              src={user.picture}
              alt={user.name ?? ""}
              width={48}
              height={48}
              className="size-12 rounded-full object-cover"
            />
          ) : (
            <span
              className="grid size-12 place-items-center rounded-full font-serif text-xl text-[#fdf8ec]"
              style={{ background: TINT }}
            >
              {user?.name?.charAt(0) ?? "?"}
            </span>
          )}
          <div>
            <div className="font-medium text-[#2a1a10]">{user?.name ?? "—"}</div>
            <div className="text-sm text-[#7a6553]">{user?.email ?? "—"}</div>
          </div>
        </div>
      </div>

      {/* linkedin sync */}
      <div className="mt-5">
        <LinkedInSyncForm />
      </div>
    </div>
  );
}
