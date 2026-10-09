"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";

const jobSchema = z.object({
  title: z.string().min(1, "Required").max(200),
  company: z.string().min(1, "Required").max(200),
  jdText: z.string().min(1, "Required"),
  url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

type JobFormValues = z.infer<typeof jobSchema>;

interface JobFormProps {
  onSuccess?: (jobId: string) => void;
}

export function JobForm({ onSuccess }: JobFormProps) {
  const router = useRouter();
  const createJob = trpc.jobs.create.useMutation({
    onSuccess(data) {
      if (onSuccess) {
        onSuccess(data.jobId);
      } else {
        router.push(`/jobs/${data.jobId}`);
      }
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobSchema),
  });

  const onSubmit = (values: JobFormValues) => {
    createJob.mutate({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-[#2a1a10] mb-1.5">
            Job title <span className="text-red-500">*</span>
          </label>
          <input
            {...register("title")}
            placeholder="Software Engineer"
            className="w-full rounded-lg border border-[#2a1a10]/20 bg-white px-3 py-2 text-sm text-[#2a1a10] placeholder:text-[#2a1a10]/40 focus:border-[#c89a6a] focus:outline-none focus:ring-2 focus:ring-[#c89a6a]/20"
          />
          {errors.title && (
            <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-[#2a1a10] mb-1.5">
            Company <span className="text-red-500">*</span>
          </label>
          <input
            {...register("company")}
            placeholder="Acme Corp"
            className="w-full rounded-lg border border-[#2a1a10]/20 bg-white px-3 py-2 text-sm text-[#2a1a10] placeholder:text-[#2a1a10]/40 focus:border-[#c89a6a] focus:outline-none focus:ring-2 focus:ring-[#c89a6a]/20"
          />
          {errors.company && (
            <p className="mt-1 text-xs text-red-500">{errors.company.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#2a1a10] mb-1.5">
          Job URL
        </label>
        <input
          {...register("url")}
          type="url"
          placeholder="https://jobs.example.com/123"
          className="w-full rounded-lg border border-[#2a1a10]/20 bg-white px-3 py-2 text-sm text-[#2a1a10] placeholder:text-[#2a1a10]/40 focus:border-[#c89a6a] focus:outline-none focus:ring-2 focus:ring-[#c89a6a]/20"
        />
        {errors.url && (
          <p className="mt-1 text-xs text-red-500">{errors.url.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-[#2a1a10] mb-1.5">
          Job description <span className="text-red-500">*</span>
        </label>
        <textarea
          {...register("jdText")}
          rows={12}
          placeholder="Paste the full job description here..."
          className="w-full rounded-lg border border-[#2a1a10]/20 bg-white px-3 py-2 text-sm text-[#2a1a10] placeholder:text-[#2a1a10]/40 focus:border-[#c89a6a] focus:outline-none focus:ring-2 focus:ring-[#c89a6a]/20 resize-y"
        />
        {errors.jdText && (
          <p className="mt-1 text-xs text-red-500">{errors.jdText.message}</p>
        )}
      </div>

      {createJob.error && (
        <p className="text-sm text-red-500">
          {createJob.error.message ?? "Failed to save job. Please try again."}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting || createJob.isPending}
          className="rounded-full px-6 py-2 text-sm font-semibold text-[#f5ecdc] disabled:opacity-50 transition"
          style={{ background: "#5a3825" }}
        >
          {createJob.isPending ? "Saving…" : "Save job"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full border border-[#2a1a10]/20 px-6 py-2 text-sm text-[#2a1a10]/70 hover:bg-[#2a1a10]/5"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
