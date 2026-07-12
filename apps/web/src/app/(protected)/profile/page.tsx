import { LinkedInUrlForm } from "@/features/linkedin-sync/linkedin-url-form";
import { TINT } from "@/components/site/theme";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Profile — Renzoa",
};

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-serif text-2xl italic text-[#2a1a10]">Profile</h1>
      <p className="mt-1 text-sm text-[#2a1a10]/55">
        Manage your account and import your career history.
      </p>

      <div className="mt-8 space-y-6">
        {/* LinkedIn import */}
        <section className="rounded-2xl border border-[#2a1a10]/10 bg-white/50 px-6 py-6">
          <div className="mb-5 flex items-center gap-3">
            <div
              className="grid size-9 shrink-0 place-items-center rounded-xl text-[#f5ecdc]"
              style={{ background: TINT }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </div>
            <div>
              <h2 className="font-semibold text-[#2a1a10]">Import from LinkedIn</h2>
              <p className="text-sm text-[#2a1a10]/55">
                Paste your LinkedIn profile URL to import your career history as a structured resume.
              </p>
            </div>
          </div>
          <LinkedInUrlForm />
        </section>

        {/* Account info placeholder */}
        <section className="rounded-2xl border border-[#2a1a10]/8 bg-[#fbf6ea]/60 px-6 py-6">
          <h2 className="mb-1 font-semibold text-[#2a1a10]/70">Account</h2>
          <p className="text-sm text-[#2a1a10]/45">
            Account settings and subscription management are coming soon.
          </p>
        </section>
      </div>
    </div>
  );
}
