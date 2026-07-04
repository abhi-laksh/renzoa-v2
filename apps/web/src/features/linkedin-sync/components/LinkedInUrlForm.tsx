"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc/client";
import { TINT } from "@/components/site/theme";

const formSchema = z.object({
  url: z
    .string()
    .min(1, "LinkedIn URL is required")
    .url("Must be a valid URL")
    .regex(
      /^https:\/\/(www\.)?linkedin\.com\/in\/[A-Za-z0-9\-_%]+\/?$/,
      "Must be a https://linkedin.com/in/<handle> URL",
    ),
});

type FormValues = z.infer<typeof formSchema>;

export function LinkedInUrlForm() {
  const router = useRouter();
  const utils = trpc.useUtils();
  const [cached, setCached] = useState<boolean | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({ resolver: zodResolver(formSchema) });

  const sync = trpc.linkedin.sync.useMutation({
    onSuccess(data) {
      setCached(data.cached);
      utils.auth.me.invalidate();
      router.push(`/resumes/${data.resumeId}`);
    },
  });

  return (
    <form onSubmit={handleSubmit((v) => sync.mutate({ url: v.url }))} className="space-y-4">
      <div>
        <label htmlFor="linkedin-url" className="block text-sm font-medium text-[#2a1a10]">
          LinkedIn profile URL
        </label>
        <p className="mt-0.5 text-xs text-[#2a1a10]/55">
          e.g. https://linkedin.com/in/yourhandle
        </p>
        <div className="mt-1.5 flex gap-2">
          <input
            id="linkedin-url"
            type="url"
            {...register("url")}
            placeholder="https://linkedin.com/in/yourhandle"
            className="flex-1 rounded-lg border border-[#d9c9ad] bg-white/70 px-3.5 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#2a1a10]/40 focus:border-[#5a3825] focus:outline-none focus:ring-2 focus:ring-[#5a3825]/20"
          />
          <button
            type="submit"
            disabled={sync.isPending}
            className="rounded-lg px-5 py-2.5 text-sm font-semibold text-[#f5ecdc] transition hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
            style={{ background: TINT }}
          >
            {sync.isPending ? "Importing…" : "Import"}
          </button>
        </div>
        {errors.url && <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>}
      </div>

      {sync.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {sync.error.message}
        </div>
      )}

      {cached !== null && !sync.isPending && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {cached ? "Loaded from cache." : "Profile imported successfully."}
        </div>
      )}
    </form>
  );
}
