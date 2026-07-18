"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { trpc } from "@/lib/trpc/client";

const STRATEGIES = ["behavioural", "technical", "system-design"] as const;

const schema = z.object({
  jobId: z.string().min(1, "Pick a job"),
  strategy: z.enum(STRATEGIES),
  count: z.number().int().min(1).max(50).optional(),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  resumeId: string;
  onSuccess: () => void;
}

export function GenerateQaForm({ resumeId, onSuccess }: Props) {
  const { data: jobs } = trpc.jobs.list.useQuery({ limit: 100 });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { strategy: "behavioural", count: 10 },
  });

  const generate = trpc.interviewQa.generate.useMutation({
    onSuccess() {
      onSuccess();
    },
  });

  return (
    <form onSubmit={handleSubmit((d) => generate.mutate({ ...d, resumeId }))} className="flex flex-col gap-4">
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
        <label className="text-sm font-medium text-[#2a1a10]">Strategy</label>
        <div className="flex gap-3">
          {STRATEGIES.map((s) => (
            <label key={s} className="flex cursor-pointer items-center gap-1.5 text-sm">
              <input type="radio" {...register("strategy")} value={s} />
              <span className="capitalize">{s}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-[#2a1a10]">Number of questions (1–50)</label>
        <input
          type="number"
          {...register("count", { valueAsNumber: true })}
          min={1}
          max={50}
          className="w-24 rounded-xl border border-[#2a1a10]/15 bg-white/70 px-4 py-2.5 text-sm text-[#2a1a10]"
        />
      </div>

      {generate.error && <p className="text-sm text-red-600">{generate.error.message}</p>}

      <button
        type="submit"
        disabled={generate.isPending}
        className="self-start rounded-full bg-[#5a3825] px-6 py-2.5 text-sm font-medium text-white disabled:opacity-60 hover:bg-[#5a3825]/85"
      >
        {generate.isPending ? "Generating…" : "Generate Q&A"}
      </button>
    </form>
  );
}
