"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

const TONES = ["professional", "enthusiastic", "concise"] as const;

const schema = z.object({
  resumeId: z.string().min(1, "Select a resume"),
  jobId: z.string().min(1, "Select a job"),
  tone: z.enum(TONES),
});

type FormValues = z.infer<typeof schema>;

const TONE_LABEL: Record<string, string> = {
  professional: "Professional",
  enthusiastic: "Enthusiastic",
  concise: "Concise",
};

export function GenerateCoverLetterForm() {
  const router = useRouter();

  const resumeQuery = trpc.resume.list.useQuery({ limit: 100 });
  const jobQuery = trpc.jobs.list.useQuery({ limit: 100 });

  const generate = trpc.tailor.coverLetter.useMutation({
    onSuccess(data) {
      router.push(`/cover-letters/${data.coverLetterId}`);
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { tone: "professional" },
  });

  function onSubmit(values: FormValues) {
    generate.mutate(values);
  }

  const inputCls =
    "w-full rounded-xl border border-[#d9c9ad] bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10] outline-none focus:border-[#5a3825]/50 focus:ring-1 focus:ring-[#5a3825]/20";
  const labelCls = "block text-xs font-medium text-[#2a1a10]/60 mb-1.5";
  const errCls = "mt-1 text-xs text-red-600";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label className={labelCls}>Resume</label>
        <select {...register("resumeId")} className={inputCls} disabled={resumeQuery.isLoading}>
          <option value="">
            {resumeQuery.isLoading ? "Loading…" : "Select a resume"}
          </option>
          {resumeQuery.data?.items.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name ?? "Untitled resume"}
            </option>
          ))}
        </select>
        {errors.resumeId && <p className={errCls}>{errors.resumeId.message}</p>}
      </div>

      <div>
        <label className={labelCls}>Job</label>
        <select {...register("jobId")} className={inputCls} disabled={jobQuery.isLoading}>
          <option value="">
            {jobQuery.isLoading ? "Loading…" : "Select a job"}
          </option>
          {jobQuery.data?.items.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} — {j.company}
            </option>
          ))}
        </select>
        {errors.jobId && <p className={errCls}>{errors.jobId.message}</p>}
      </div>

      <div>
        <label className={labelCls}>Tone</label>
        <select {...register("tone")} className={inputCls}>
          {TONES.map((t) => (
            <option key={t} value={t}>{TONE_LABEL[t]}</option>
          ))}
        </select>
      </div>

      {generate.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {generate.error.message}
        </div>
      )}

      <button
        type="submit"
        disabled={generate.isPending}
        className="rounded-full px-6 py-2.5 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90 disabled:opacity-50"
        style={{ background: TINT }}
      >
        {generate.isPending ? "Generating…" : "Generate cover letter"}
      </button>
    </form>
  );
}
