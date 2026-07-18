"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { trpc } from "@/lib/trpc/client";

const schema = z.object({
  jobId: z.string().min(1, "Pick a job"),
  cap: z.number().int().min(1).max(100).optional(),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  resumeId: string;
  onSuccess: () => void;
}

export function GenerateTopicsForm({ resumeId, onSuccess }: Props) {
  const { data: jobs } = trpc.jobs.list.useQuery({ limit: 100 });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { cap: 30 },
  });

  const extract = trpc.concepts.extract.useMutation({
    onSuccess() {
      onSuccess();
    },
  });

  return (
    <form
      onSubmit={handleSubmit((d) => extract.mutate({ ...d, resumeId }))}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-[#2a1a10]">Job</label>
        <select
          {...register("jobId")}
          className="rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10]"
        >
          <option value="">Select a job…</option>
          {jobs?.items.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} — {j.company}
            </option>
          ))}
        </select>
        {errors.jobId && <p className="text-xs text-red-600">{errors.jobId.message}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-[#2a1a10]">Max topics (1–100)</label>
        <input
          type="number"
          {...register("cap", { valueAsNumber: true })}
          min={1}
          max={100}
          className="w-24 rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10]"
        />
      </div>

      {extract.error && <p className="text-sm text-red-600">{extract.error.message}</p>}

      <button
        type="submit"
        disabled={extract.isPending}
        className="self-start rounded-full bg-[#5a3825] px-6 py-2.5 text-sm font-medium text-white disabled:opacity-60 hover:bg-[#5a3825]/85"
      >
        {extract.isPending ? "Extracting…" : "Extract topics"}
      </button>
    </form>
  );
}
