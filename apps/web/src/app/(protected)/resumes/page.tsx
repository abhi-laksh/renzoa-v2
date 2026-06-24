import { createServerTrpc } from "@/lib/trpc/server";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  complete: "Parsed",
  partial: "Partially parsed",
};

export default async function ResumesPage() {
  const trpc = await createServerTrpc();
  const { items } = await trpc.resume.list.query({ limit: 20 });

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-3xl font-semibold">Your resumes</h1>

      {items.length === 0 ? (
        <p className="mt-3 text-sm text-neutral-600">
          No resumes yet. Upload a PDF to get started.
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-neutral-200">
          {items.map((resume) => (
            <li key={resume.id} className="flex items-center justify-between py-4">
              <div>
                <p className="font-medium">{resume.name ?? "Untitled resume"}</p>
                {resume.headline ? (
                  <p className="text-sm text-neutral-600">{resume.headline}</p>
                ) : null}
              </div>
              <span className="text-xs uppercase tracking-wide text-neutral-500">
                {resume.parseStatus ? STATUS_LABEL[resume.parseStatus] ?? resume.parseStatus : "Pending"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
