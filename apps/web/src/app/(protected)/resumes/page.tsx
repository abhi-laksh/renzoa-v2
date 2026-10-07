"use client";

import { EmptyState, LinkButton, PageHeader } from "@/components/app/ui";

// NOTE: the API does not expose a `resume` tRPC router yet (AppRouter has no
// `resume.list`). Once it exists, swap this empty state for
// `trpc.resume.list.useQuery()` and render { id, status, createdAt } rows.
export default function ResumesPage() {
  return (
    <>
      <PageHeader
        title="Resumes"
        description="Resumes imported from LinkedIn or PDF."
        action={<LinkButton href="/profile">Import from LinkedIn</LinkButton>}
      />
      <EmptyState
        message="No resumes to show yet. Import one from your LinkedIn profile to get started."
        action={<LinkButton href="/profile" variant="secondary">Go to import</LinkButton>}
      />
    </>
  );
}
