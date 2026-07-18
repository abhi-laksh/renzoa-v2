"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

const TONES = ["professional", "enthusiastic", "concise"] as const;

const schema = z.object({
  resumeId: z.string().min(1, "Pick a resume"),
  jobId: z.string().min(1, "Pick a job"),
  tone: z.enum(TONES),
});
type FormValues = z.infer<typeof schema>;

export function CoverLetterPromptForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { data: resumes } = trpc.resume.list.useQuery();
  const { data: jobs } = trpc.jobs.list.useQuery({ limit: 100 });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      jobId: searchParams.get("jobId") ?? "",
      tone: "professional",
    },
  });

  const generate = trpc.tailor.coverLetter.useMutation({
    onSuccess({ coverLetterId }) {
      router.push(`/cover-letters/${coverLetterId}`);
    },
  });

  return (
    <form onSubmit={handleSubmit((d) => generate.mutate(d))} className="flex flex-col gap-5">
      <Field label="Resume" error={errors.resumeId?.message}>
        <select {...register("resumeId")} className={selectCls}>
          <option value="">Select a resume…</option>
          {resumes?.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name ?? `Resume ${r.id.slice(0, 6)}`}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Job" error={errors.jobId?.message}>
        <select {...register("jobId")} className={selectCls}>
          <option value="">Select a job…</option>
          {jobs?.items.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} — {j.company}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Tone">
        <div className="flex gap-3">
          {TONES.map((t) => (
            <label key={t} className="flex cursor-pointer items-center gap-1.5 text-sm">
              <input type="radio" {...register("tone")} value={t} />
              <span className="capitalize">{t}</span>
            </label>
          ))}
        </div>
      </Field>

      {generate.error && <p className="text-sm text-red-600">{generate.error.message}</p>}

      <button
        type="submit"
        disabled={generate.isPending}
        className="self-start rounded-full bg-[#5a3825] px-6 py-2.5 text-sm font-medium text-white disabled:opacity-60 hover:bg-[#5a3825]/85"
      >
        {generate.isPending ? "Generating…" : "Generate cover letter"}
      </button>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-[#2a1a10]">{label}</label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

const selectCls =
  "rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10] focus:border-[#5a3825]/50 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/20";
