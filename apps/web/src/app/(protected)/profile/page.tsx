import { LinkedInUrlForm } from "@/features/linkedin-sync/components/LinkedInUrlForm";

export const dynamic = "force-dynamic";

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-[var(--fg)]">Profile</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Manage your account and import data
        </p>
      </div>

      <div className="space-y-6">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="mb-1 text-base font-semibold text-[var(--fg)]">LinkedIn import</h2>
          <p className="mb-4 text-sm text-[var(--muted)]">
            Import your LinkedIn profile to create a resume automatically. Paste your public
            profile URL below.
          </p>
          <LinkedInUrlForm />
        </section>
      </div>
    </div>
  );
}
