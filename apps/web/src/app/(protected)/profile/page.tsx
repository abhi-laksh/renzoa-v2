"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { trpc } from "@/lib/trpc/client";

const schema = z.object({
  url: z
    .string()
    .url("Enter a valid LinkedIn URL")
    .min(1, "Required")
    .refine((u) => u.includes("linkedin.com/in/"), {
      message: "Must be a LinkedIn profile URL",
    }),
});

type FormValues = z.infer<typeof schema>;

export default function ProfilePage() {
  const router = useRouter();
  const [synced, setSynced] = useState(false);

  const meQuery = trpc.auth.me.useQuery();
  const user = meQuery.data;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { url: "" },
  });

  const syncMutation = trpc.linkedin.sync.useMutation({
    onSuccess: () => {
      setSynced(true);
      setTimeout(() => {
        router.push("/resumes");
      }, 1500);
    },
  });

  const onSubmit = (values: FormValues) => {
    setSynced(false);
    syncMutation.mutate({ url: values.url });
  };

  const avatarLetter = (user?.name || user?.email || "?")
    .charAt(0)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-2xl px-6 py-10 space-y-8">
      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="text-lg font-semibold text-fg">Account</h2>
        <p className="mt-1 text-sm text-muted">
          Your personal account information
        </p>

        <div className="mt-6 flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-semibold text-primary-fg">
            {meQuery.isLoading ? "" : avatarLetter}
          </div>

          {meQuery.isLoading ? (
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 animate-pulse rounded bg-bg" />
              <div className="h-3 w-48 animate-pulse rounded bg-bg" />
            </div>
          ) : (
            <div className="min-w-0">
              <p className="truncate text-base font-medium text-fg">
                {user?.name || "Unnamed user"}
              </p>
              <p className="truncate text-sm text-muted">{user?.email}</p>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="text-lg font-semibold text-fg">Sync LinkedIn Profile</h2>
        <p className="mt-1 text-sm text-muted">
          Import your work history from LinkedIn
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div className="space-y-2">
            <label htmlFor="url" className="block text-sm font-medium text-fg">
              LinkedIn URL
            </label>
            <input
              id="url"
              type="url"
              autoComplete="url"
              placeholder="https://linkedin.com/in/yourname"
              disabled={syncMutation.isPending || synced}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
              {...register("url")}
            />
            {errors.url && (
              <p className="text-sm text-accent">{errors.url.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={syncMutation.isPending || synced}
            className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg transition-opacity hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {syncMutation.isPending ? "Syncing…" : "Sync Profile"}
          </button>

          {synced && (
            <p className="text-sm text-primary">
              Profile synced! Redirecting to your resume…
            </p>
          )}

          {syncMutation.isError && !synced && (
            <p className="text-sm text-accent">
              {syncMutation.error?.message ||
                "Something went wrong. Please try again."}
            </p>
          )}
        </form>
      </section>
    </div>
  );
}
