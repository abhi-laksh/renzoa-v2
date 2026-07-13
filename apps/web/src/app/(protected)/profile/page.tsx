import { LinkedInSyncSection } from "@/features/linkedin-sync/components/LinkedInSyncSection";

export const dynamic = "force-dynamic";

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="mb-2 text-2xl font-semibold text-fg">Profile</h1>
      <p className="mb-8 text-sm text-muted">Manage your account and import your resume.</p>

      <div className="space-y-8">
        <LinkedInSyncSection />
      </div>
    </div>
  );
}
