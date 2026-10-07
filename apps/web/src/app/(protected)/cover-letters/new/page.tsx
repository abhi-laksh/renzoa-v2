"use client";

import { zodV4Resolver } from "@/lib/form";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { BackLink, Button, Card, ErrorState, Field, inputClass, PageHeader } from "@/components/app/ui";
import { trpc } from "@/lib/trpc/client";

const TONES = ["professional", "enthusiastic", "concise"] as const;

// Mirrors apps/api/src/features/cover-letter/schema.ts#tailorCoverLetterInput.
const coverLetterFormSchema = z.object({
  resumeId: z.string().trim().min(1, "Resume ID is required"),
  jobId: z.string().trim().min(1, "Job ID is required"),
  tone: z.enum(TONES),
});

type CoverLetterFormValues = z.infer<typeof coverLetterFormSchema>;

export default function NewCoverLetterPage() {
  const router = useRouter();
  const utils = trpc.useUtils();
  const generate = trpc.tailor.coverLetter.useMutation({
    async onSuccess() {
      await utils.coverLetter.list.invalidate();
      router.push("/cover-letters");
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CoverLetterFormValues>({
    resolver: zodV4Resolver(coverLetterFormSchema),
    defaultValues: { resumeId: "", jobId: "", tone: "professional" },
  });

  const onSubmit = handleSubmit((values) => generate.mutate(values));

  return (
    <>
      <BackLink href="/cover-letters" label="Cover Letters" />
      <PageHeader title="New cover letter" description="Generate a letter tailored to a job." />

      <Card>
        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Resume ID" htmlFor="resumeId" error={errors.resumeId?.message} required>
              <input id="resumeId" className={inputClass} autoComplete="off" {...register("resumeId")} />
            </Field>
            <Field label="Job ID" htmlFor="jobId" error={errors.jobId?.message} required>
              <input id="jobId" className={inputClass} autoComplete="off" {...register("jobId")} />
            </Field>
          </div>

          <Field label="Tone" htmlFor="tone" error={errors.tone?.message}>
            <select id="tone" className={inputClass} {...register("tone")}>
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </option>
              ))}
            </select>
          </Field>

          {generate.error ? <ErrorState message={generate.error.message} /> : null}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => router.push("/cover-letters")}>
              Cancel
            </Button>
            <Button type="submit" disabled={generate.isPending}>
              {generate.isPending ? "Generating…" : "Generate"}
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
