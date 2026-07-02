"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { trpc } from "@/lib/trpc/client";

const schema = z.object({
  title: z.string().min(1, "Required").max(200),
  company: z.string().min(1, "Required").max(200),
  jdText: z.string().min(1, "Required").max(30000, "Too long"),
  url: z.string().url("Invalid URL").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof schema>;

const inputClass =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary";
const errorClass = "text-xs text-red-700 mt-1";

export default function NewJobPage() {
  const router = useRouter();
  const utils = trpc.useUtils();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", company: "", jdText: "", url: "" },
  });

  const createMut = trpc.jobs.create.useMutation({
    onSuccess() {
      utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  const onSubmit = handleSubmit((values) => {
    createMut.mutate({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url ? values.url : undefined,
    });
  });

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold text-fg">Add Job</h1>
        <Link
          href="/jobs"
          className="text-sm font-medium text-muted transition-colors hover:text-fg"
        >
          Cancel
        </Link>
      </div>

      <form onSubmit={onSubmit} className="mt-8 space-y-6" noValidate>
        <div>
          <label
            htmlFor="title"
            className="mb-1.5 block text-sm font-medium text-fg"
          >
            Job Title
          </label>
          <input
            id="title"
            type="text"
            placeholder="Senior Frontend Engineer"
            className={inputClass}
            {...register("title")}
          />
          {errors.title && <p className={errorClass}>{errors.title.message}</p>}
        </div>

        <div>
          <label
            htmlFor="company"
            className="mb-1.5 block text-sm font-medium text-fg"
          >
            Company
          </label>
          <input
            id="company"
            type="text"
            placeholder="Acme Inc."
            className={inputClass}
            {...register("company")}
          />
          {errors.company && (
            <p className={errorClass}>{errors.company.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="jdText"
            className="mb-1.5 block text-sm font-medium text-fg"
          >
            Job Description
          </label>
          <textarea
            id="jdText"
            rows={12}
            placeholder="Paste the full job description here..."
            className={`${inputClass} resize-y`}
            {...register("jdText")}
          />
          {errors.jdText && (
            <p className={errorClass}>{errors.jdText.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="url"
            className="mb-1.5 block text-sm font-medium text-fg"
          >
            URL{" "}
            <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="url"
            type="text"
            placeholder="https://example.com/jobs/123"
            className={inputClass}
            {...register("url")}
          />
          {errors.url && <p className={errorClass}>{errors.url.message}</p>}
        </div>

        {createMut.isError && (
          <p className="text-xs text-red-700">
            Could not save the job. Please try again.
          </p>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={createMut.isPending}
            className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg transition-colors hover:bg-accent focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {createMut.isPending ? "Saving..." : "Save Job"}
          </button>
          <Link
            href="/jobs"
            className="inline-flex items-center rounded-lg border border-border bg-bg px-4 py-2 text-sm font-medium text-fg transition-colors hover:bg-surface"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
