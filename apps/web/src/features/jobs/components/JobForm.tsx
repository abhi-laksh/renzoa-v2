"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { createJobSchema, type CreateJobFormValues } from "../lib/job.schema";

export function JobForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateJobFormValues>({
    resolver: zodResolver(createJobSchema),
  });

  const create = trpc.jobs.create.useMutation({
    onSuccess() {
      router.push("/jobs");
      router.refresh();
    },
  });

  const onSubmit = handleSubmit((data) => {
    create.mutate({
      title: data.title,
      company: data.company,
      jdText: data.jdText,
      url: data.url || undefined,
    });
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="title">
          Job title
        </label>
        <input
          id="title"
          type="text"
          placeholder="e.g. Senior Software Engineer"
          className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-400"
          {...register("title")}
        />
        {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="company">
          Company
        </label>
        <input
          id="company"
          type="text"
          placeholder="e.g. Acme Corp"
          className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-400"
          {...register("company")}
        />
        {errors.company && <p className="mt-1 text-xs text-red-600">{errors.company.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="url">
          Job URL <span className="text-neutral-400">(optional)</span>
        </label>
        <input
          id="url"
          type="url"
          placeholder="https://..."
          className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-400"
          {...register("url")}
        />
        {errors.url && <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="jdText">
          Job description
        </label>
        <textarea
          id="jdText"
          rows={10}
          placeholder="Paste the full job description here…"
          className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-400 resize-y"
          {...register("jdText")}
        />
        {errors.jdText && <p className="mt-1 text-xs text-red-600">{errors.jdText.message}</p>}
      </div>

      {create.error && (
        <p className="text-sm text-red-600">{create.error.message}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || create.isPending}
        className="rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-50 transition-colors"
      >
        {create.isPending ? "Saving…" : "Save job"}
      </button>
    </form>
  );
}
