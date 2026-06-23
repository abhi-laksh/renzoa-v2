"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { trpc } from "@/lib/trpc/client";
import { jobFormSchema, type JobFormValues } from "../lib/job.schema";

export function JobForm() {
  const router = useRouter();
  const utils = trpc.useUtils();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<JobFormValues>({
    defaultValues: { title: "", company: "", jdText: "", url: "" },
  });

  const createJob = trpc.jobs.create.useMutation({
    onSuccess: async (data) => {
      await utils.jobs.list.invalidate();
      router.push(`/jobs/${data.jobId}`);
    },
  });

  const onSubmit = (values: JobFormValues) => {
    const result = jobFormSchema.safeParse(values);
    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (field === "title" || field === "company" || field === "jdText" || field === "url") {
          setError(field, { message: issue.message });
        }
      }
      return;
    }

    createJob.mutate({
      title: result.data.title,
      company: result.data.company,
      jdText: result.data.jdText,
      url: result.data.url ? result.data.url : undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-neutral-900">
          Title
        </label>
        <input
          id="title"
          type="text"
          {...register("title")}
          className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        {errors.title && (
          <p role="alert" className="mt-1 text-xs text-red-700">
            {errors.title.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="company" className="block text-sm font-medium text-neutral-900">
          Company
        </label>
        <input
          id="company"
          type="text"
          {...register("company")}
          className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        {errors.company && (
          <p role="alert" className="mt-1 text-xs text-red-700">
            {errors.company.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="url" className="block text-sm font-medium text-neutral-900">
          Job URL (optional)
        </label>
        <input
          id="url"
          type="text"
          {...register("url")}
          className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        {errors.url && (
          <p role="alert" className="mt-1 text-xs text-red-700">
            {errors.url.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="jdText" className="block text-sm font-medium text-neutral-900">
          Job description
        </label>
        <textarea
          id="jdText"
          rows={10}
          {...register("jdText")}
          className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        {errors.jdText && (
          <p role="alert" className="mt-1 text-xs text-red-700">
            {errors.jdText.message}
          </p>
        )}
      </div>

      {createJob.isError && (
        <p role="alert" className="text-sm text-red-700">
          {createJob.error.message}
        </p>
      )}

      <button
        type="submit"
        disabled={createJob.isPending}
        className="inline-flex w-fit items-center rounded-full bg-black px-5 py-2.5 text-sm font-medium text-white transition hover:bg-black/85 disabled:opacity-60"
      >
        {createJob.isPending ? "Saving…" : "Save job"}
      </button>
    </form>
  );
}
