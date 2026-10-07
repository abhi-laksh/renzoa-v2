"use client";

import { zodV4Resolver } from "@/lib/form";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button, Card, ErrorState, Field, inputClass, LoadingState, PageHeader } from "@/components/app/ui";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/lib/trpc/client";

// Mirrors apps/api/src/features/linkedin-sync/schema.ts#linkedinUrlSchema.
const LINKEDIN_PROFILE_RE = /^https:\/\/(www\.)?linkedin\.com\/in\/[A-Za-z0-9\-_%]+\/?$/;

const linkedinFormSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "LinkedIn URL is required")
    .regex(LINKEDIN_PROFILE_RE, "Must be a https://linkedin.com/in/<handle> URL"),
});

type LinkedinFormValues = z.infer<typeof linkedinFormSchema>;

export default function ProfilePage() {
  const { user, isLoading } = useAuth();
  const sync = trpc.linkedin.sync.useMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LinkedinFormValues>({
    resolver: zodV4Resolver(linkedinFormSchema),
    defaultValues: { url: "" },
  });

  const onSubmit = handleSubmit(({ url }) => sync.mutate({ url }));

  return (
    <>
      <PageHeader title="Profile" />

      <Card>
        <h2 className="text-sm font-medium text-[#2a1a10]/70">Account</h2>
        {isLoading ? (
          <LoadingState />
        ) : (
          <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
            <div className="min-w-0">
              <dt className="text-xs text-[#2a1a10]/50">Email</dt>
              <dd className="truncate">{user?.email ?? "—"}</dd>
            </div>
            {user?.name ? (
              <div className="min-w-0">
                <dt className="text-xs text-[#2a1a10]/50">Name</dt>
                <dd className="truncate">{user.name}</dd>
              </div>
            ) : null}
          </dl>
        )}
      </Card>

      <Card className="mt-6">
        <h2 className="text-sm font-medium text-[#2a1a10]/70">Import from LinkedIn</h2>
        <p className="mt-1 text-sm text-[#2a1a10]/60">
          We&apos;ll build a resume from your public LinkedIn profile.
        </p>
        <form onSubmit={onSubmit} className="mt-4 space-y-4" noValidate>
          <Field label="LinkedIn profile URL" htmlFor="linkedin-url" error={errors.url?.message} required>
            <input
              id="linkedin-url"
              type="url"
              className={inputClass}
              placeholder="https://www.linkedin.com/in/your-handle"
              {...register("url")}
            />
          </Field>

          {sync.error ? <ErrorState message={sync.error.message} /> : null}
          {sync.data ? (
            <p className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800" role="status">
              {sync.data.cached ? "Profile already synced recently." : "Profile synced."} Resume ID:{" "}
              <span className="font-mono">{sync.data.resumeId}</span>
            </p>
          ) : null}

          <div className="flex justify-end">
            <Button type="submit" disabled={sync.isPending}>
              {sync.isPending ? "Syncing…" : "Sync LinkedIn"}
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
