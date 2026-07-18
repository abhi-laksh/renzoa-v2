"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { trpc } from "@/lib/trpc/client";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const schema = z.object({
  title: z.string().min(1, "Title required").max(200),
  company: z.string().min(1, "Company required").max(200),
  jdText: z.string().min(1, "Job description required"),
  url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});
type FormValues = z.infer<typeof schema>;

export function JobForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const create = trpc.jobs.create.useMutation({
    onSuccess({ jobId }) {
      router.push(`/jobs/${jobId}`);
    },
  });

  return (
    <form
      onSubmit={handleSubmit((data) =>
        create.mutate({
          title: data.title,
          company: data.company,
          jdText: data.jdText,
          url: data.url || undefined,
        }),
      )}
      className="flex flex-col gap-5"
    >
      <Field label="Job title" error={errors.title?.message}>
        <input {...register("title")} placeholder="Senior Software Engineer" className={inputCls} />
      </Field>
      <Field label="Company" error={errors.company?.message}>
        <input {...register("company")} placeholder="Acme Corp" className={inputCls} />
      </Field>
      <Field label="Job URL (optional)" error={errors.url?.message}>
        <input {...register("url")} placeholder="https://company.com/jobs/123" className={inputCls} />
      </Field>
      <Field label="Job description" error={errors.jdText?.message}>
        <textarea
          {...register("jdText")}
          rows={10}
          placeholder="Paste the full job description here…"
          className={cn(inputCls, "resize-y")}
        />
      </Field>
      {create.error && (
        <p className="text-sm text-red-600">{create.error.message}</p>
      )}
      <button
        type="submit"
        disabled={isSubmitting || create.isPending}
        className="self-start rounded-full bg-[#5a3825] px-6 py-2.5 text-sm font-medium text-white disabled:opacity-60 hover:bg-[#5a3825]/85"
      >
        {create.isPending ? "Saving…" : "Save job"}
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

const inputCls =
  "rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10] placeholder-[#2a1a10]/40 focus:border-[#5a3825]/50 focus:outline-none focus:ring-2 focus:ring-[#5a3825]/20";
