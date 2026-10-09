"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { trpc } from "@/lib/trpc/client";

const schema = z.object({
  url: z
    .string()
    .url("Enter a valid URL")
    .refine((u) => u.includes("linkedin.com/in/"), {
      message: "Must be a LinkedIn profile URL (linkedin.com/in/...)",
    }),
});

type Values = z.infer<typeof schema>;

export function LinkedInUrlForm() {
  const sync = trpc.linkedin.sync.useMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = (values: Values) => {
    sync.mutate({ url: values.url });
  };

  return (
    <div className="rounded-xl border border-[#2a1a10]/10 bg-white p-6">
      <h2 className="font-semibold text-[#2a1a10]">Import from LinkedIn</h2>
      <p className="mt-1 text-sm text-[#2a1a10]/60">
        Paste your LinkedIn profile URL to sync your work history.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 flex gap-3">
        <div className="flex-1">
          <input
            {...register("url")}
            placeholder="https://www.linkedin.com/in/your-profile"
            className="w-full rounded-lg border border-[#2a1a10]/20 bg-white px-3 py-2 text-sm text-[#2a1a10] placeholder:text-[#2a1a10]/40 focus:border-[#c89a6a] focus:outline-none focus:ring-2 focus:ring-[#c89a6a]/20"
          />
          {errors.url && (
            <p className="mt-1 text-xs text-red-500">{errors.url.message}</p>
          )}
        </div>
        <button
          type="submit"
          disabled={sync.isPending}
          className="shrink-0 rounded-full px-5 py-2 text-sm font-semibold text-[#f5ecdc] disabled:opacity-50"
          style={{ background: "#5a3825" }}
        >
          {sync.isPending ? "Syncing…" : "Sync"}
        </button>
      </form>

      {sync.isSuccess && (
        <p className="mt-3 text-sm text-green-600">
          LinkedIn profile synced successfully!
        </p>
      )}
      {sync.isError && (
        <p className="mt-3 text-sm text-red-500">
          {sync.error.message ?? "Sync failed. Please try again."}
        </p>
      )}
    </div>
  );
}
