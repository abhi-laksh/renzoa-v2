import { LinkedInSyncForm } from "@/features/profile/components/LinkedInSyncForm";

export const dynamic = "force-dynamic";

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-fg">Profile</h1>
        <p className="mt-1 text-sm text-muted">Import your resume from LinkedIn.</p>
      </div>

      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="mb-1 text-base font-medium text-fg">Import from LinkedIn</h2>
        <p className="mb-4 text-sm text-muted">
          Paste your public LinkedIn profile URL and we will scrape it into a structured resume.
        </p>
        <LinkedInSyncForm />
      </section>
    </div>
  );
}
