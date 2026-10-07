"use client";

import { zodV4Resolver } from "@/lib/form";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { BackLink, Button, Card, ErrorState, Field, inputClass, PageHeader } from "@/components/app/ui";
import { trpc } from "@/lib/trpc/client";

// Mirrors apps/api/src/features/jobs/schema.ts#createJobInput (server re-validates).
const jobFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  company: z.string().trim().min(1, "Company is required").max(200),
  jdText: z.string().trim().min(1, "Job description is required"),
  url: z
    .string()
    .trim()
    .max(2048)
    .refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "Must be an http(s) URL"),
});

type JobFormValues = z.infer<typeof jobFormSchema>;

export default function NewJobPage() {
  const router = useRouter();
  const utils = trpc.useUtils();
  const createJob = trpc.jobs.create.useMutation({
    async onSuccess() {
      await utils.jobs.list.invalidate();
      router.push("/jobs");
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<JobFormValues>({
    resolver: zodV4Resolver(jobFormSchema),
    defaultValues: { title: "", company: "", jdText: "", url: "" },
  });

  const onSubmit = handleSubmit((values) => {
    createJob.mutate({
      title: values.title,
      company: values.company,
      jdText: values.jdText,
      url: values.url ? values.url : undefined,
    });
  });

  return (
    <>
      <BackLink href="/jobs" label="Jobs" />
      <PageHeader title="New job" description="Paste the job description you want to tailor for." />

      <Card>
        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Title" htmlFor="title" error={errors.title?.message} required>
              <input id="title" className={inputClass} placeholder="Senior Frontend Engineer" {...register("title")} />
            </Field>
            <Field label="Company" htmlFor="company" error={errors.company?.message} required>
              <input id="company" className={inputClass} placeholder="Acme Inc." {...register("company")} />
            </Field>
          </div>

          <Field label="Job posting URL" htmlFor="url" error={errors.url?.message} hint="Optional">
            <input id="url" type="url" className={inputClass} placeholder="https://…" {...register("url")} />
          </Field>

          <Field label="Job description" htmlFor="jdText" error={errors.jdText?.message} required>
            <textarea
              id="jdText"
              rows={12}
              className={`${inputClass} resize-y font-mono text-[13px] leading-relaxed`}
              placeholder="Paste the full job description here…"
              {...register("jdText")}
            />
          </Field>

          {createJob.error ? <ErrorState message={createJob.error.message} /> : null}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => router.push("/jobs")}>
              Cancel
            </Button>
            <Button type="submit" disabled={createJob.isPending}>
              {createJob.isPending ? "Saving…" : "Save job"}
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
