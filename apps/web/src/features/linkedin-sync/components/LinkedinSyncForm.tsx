"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CheckCircle, Linkedin, RefreshCw } from "lucide-react";
import { linkedinUrlSchema } from "../../../../../api/src/features/linkedin-sync/schema";
import { useSync } from "../hooks/useLinkedin";

const formSchema = z.object({
  url: linkedinUrlSchema,
});

type FormValues = z.input<typeof formSchema>;

export interface LinkedinSyncSuccess {
  resumeId: string;
  cached: boolean;
}

interface Props {
  onSuccess?: (result: LinkedinSyncSuccess) => void;
}

/**
 * Maps tRPC error codes / messages from the linkedin.sync mutation to
 * user-friendly strings. Source of truth:
 *   - apps/api/src/features/linkedin-sync/service.ts
 *   - apps/api/src/adapters/apify.ts (apifyErrorToTRPC)
 */
function mapError(code: string | undefined, message: string | undefined): string {
  switch (code) {
    case "BAD_REQUEST":
      return "Invalid LinkedIn URL";
    case "TOO_MANY_REQUESTS":
      return "Rate limited, try again in a minute";
    case "UNPROCESSABLE_CONTENT": {
      if (message?.startsWith("PRIVATE_PROFILE")) {
        return "This LinkedIn profile is private. Make it public and try again.";
      }
      if (message?.startsWith("EMPTY_PROFILE")) {
        return "We couldn't read any data from this profile. Please check the URL.";
      }
      return message ?? "We couldn't process this profile.";
    }
    case "INTERNAL_SERVER_ERROR":
      return "LinkedIn service unavailable";
    default:
      return message ?? "Something went wrong. Please try again.";
  }
}

export function LinkedinSyncForm({ onSuccess }: Props) {
  const sync = useSync();
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: { url: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const result = await sync.mutateAsync({ url: values.url });
      onSuccess?.(result);
    } catch {
      // Surface via sync.error below; nothing else to do.
    }
  });

  const apiError = sync.error
    ? mapError(sync.error.data?.code, sync.error.message)
    : null;
  const localError = errors.url?.message ? "Invalid LinkedIn URL" : null;
  const errorText = localError ?? apiError;

  const isPending = sync.isPending;
  const disabled = !isValid || isPending;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-xl border border-border bg-surface p-6"
    >
      <div className="flex items-center gap-2">
        <Linkedin
          aria-hidden
          className="h-5 w-5 text-primary"
          strokeWidth={2}
        />
        <h2 className="text-base font-semibold text-fg">
          Import from LinkedIn
        </h2>
      </div>
      <p className="mt-1 text-sm text-muted">
        Paste a public LinkedIn profile URL. We&apos;ll parse it into a
        canonical resume.
      </p>

      <div className="mt-5">
        <label
          htmlFor="linkedin-url"
          className="block text-sm font-medium text-fg"
        >
          LinkedIn profile URL
        </label>
        <input
          id="linkedin-url"
          type="url"
          inputMode="url"
          autoComplete="url"
          spellCheck={false}
          placeholder="https://www.linkedin.com/in/..."
          aria-invalid={errorText ? "true" : "false"}
          aria-describedby={errorText ? "linkedin-url-error" : undefined}
          {...register("url")}
          className="mt-2 block w-full min-h-[44px] rounded-md border border-border bg-surface px-3 py-2 text-base text-fg placeholder:text-muted/70 transition-colors duration-150 focus:border-primary focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={disabled}
        className="mt-5 inline-flex items-center justify-center gap-2 rounded-md bg-cta px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white cursor-pointer transition-opacity duration-150 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? (
          <RefreshCw aria-hidden className="h-4 w-4 animate-spin" />
        ) : (
          <RefreshCw aria-hidden className="h-4 w-4" />
        )}
        {isPending ? "Syncing…" : "Sync profile"}
      </button>

      <div className="mt-4" aria-live="polite" aria-atomic="true">
        {errorText && (
          <div
            id="linkedin-url-error"
            role="alert"
            className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            <AlertCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorText}</span>
          </div>
        )}

        {sync.isSuccess && !errorText && (
          <div className="flex flex-wrap items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            <CheckCircle aria-hidden className="h-4 w-4 shrink-0" />
            <span>Profile synced.</span>
            {sync.data?.cached && (
              <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                cached
              </span>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
