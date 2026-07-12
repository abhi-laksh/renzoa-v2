"use client";

import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

interface JobFormValues {
  title: string;
  company: string;
  jdText: string;
  url?: string;
}

const MAX_JD_CHARS = 30000;

export function JobForm() {
  const router = useRouter();
  const utils = trpc.useUtils();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({ defaultValues: { title: "", company: "", jdText: "", url: "" } });

  const createMut = trpc.jobs.create.useMutation({
    onSuccess({ jobId }) {
      utils.jobs.list.invalidate();
      router.push(`/jobs/${jobId}`);
    },
  });

  const jdText = watch("jdText");
  const jdBytes = new TextEncoder().encode(jdText).byteLength;
  const oversized = jdBytes > 32768;

  async function onSubmit(values: JobFormValues) {
    await createMut.mutateAsync({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/55 mb-1.5">
            Job title *
          </label>
          <input
            {...register("title", { required: "Title is required", maxLength: { value: 200, message: "Max 200 chars" } })}
            placeholder="Senior Frontend Engineer"
            className="w-full rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10] placeholder-[#2a1a10]/35 outline-none transition focus:border-[#5a3825]/60 focus:ring-2 focus:ring-[#5a3825]/10"
          />
          {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/55 mb-1.5">
            Company *
          </label>
          <input
            {...register("company", { required: "Company is required", maxLength: { value: 200, message: "Max 200 chars" } })}
            placeholder="Stripe"
            className="w-full rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10] placeholder-[#2a1a10]/35 outline-none transition focus:border-[#5a3825]/60 focus:ring-2 focus:ring-[#5a3825]/10"
          />
          {errors.company && <p className="mt-1 text-xs text-red-600">{errors.company.message}</p>}
        </div>
      </div>

      <div>
        <label className="block font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/55 mb-1.5">
          Job posting URL <span className="text-[#2a1a10]/35">(optional)</span>
        </label>
        <input
          {...register("url")}
          type="url"
          placeholder="https://stripe.com/jobs/..."
          className="w-full rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10] placeholder-[#2a1a10]/35 outline-none transition focus:border-[#5a3825]/60 focus:ring-2 focus:ring-[#5a3825]/10"
        />
        {errors.url && <p className="mt-1 text-xs text-red-600">Enter a valid URL (https://...)</p>}
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/55">
            Job description *
          </label>
          <span className={`font-mono text-[10px] ${oversized ? "text-red-500" : "text-[#2a1a10]/35"}`}>
            {jdBytes.toLocaleString()} / 32,768 bytes
          </span>
        </div>
        <textarea
          {...register("jdText", {
            required: "Job description is required",
            minLength: { value: 1, message: "Job description is required" },
          })}
          rows={12}
          placeholder="Paste the full job description here…"
          className="w-full resize-y rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-3 text-sm text-[#2a1a10] placeholder-[#2a1a10]/35 outline-none transition focus:border-[#5a3825]/60 focus:ring-2 focus:ring-[#5a3825]/10 font-mono leading-relaxed"
        />
        {errors.jdText && <p className="mt-1 text-xs text-red-600">{errors.jdText.message}</p>}
        {oversized && <p className="mt-1 text-xs text-red-600">Job description exceeds 32 KB limit. Please trim it.</p>}
      </div>

      {createMut.error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {createMut.error.message.includes("OVERSIZE")
            ? "Job description is too large (max 32 KB)."
            : createMut.error.message}
        </div>
      )}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting || oversized}
          className="rounded-full px-6 py-2.5 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90 disabled:opacity-50"
          style={{ background: TINT }}
        >
          {isSubmitting ? "Saving…" : "Save job →"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full px-5 py-2.5 text-sm font-medium text-[#2a1a10]/60 transition hover:text-[#2a1a10]"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
