import Link from "next/link";
import { brand } from "@/components/landing/content";
import { HEAD, MONO } from "@/components/site/theme";
import { Wordmark } from "@/components/site/wordmark";
import { GoogleSignInButton } from "@/features/auth/components/GoogleSignInButton";

export const metadata = {
  title: `Sign in — ${brand.name}`,
  description: "Sign in with Google. Two clicks, 30 seconds to your first tailored resume.",
};

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <div className="relative min-h-screen bg-bg text-fg">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Wordmark />
          <Link
            href="/"
            className="text-sm text-muted transition-colors duration-150 hover:text-fg cursor-pointer"
          >
            ← Back home
          </Link>
        </div>
      </header>

      <main className="relative grid min-h-[calc(100vh-4rem)] place-items-center px-6 py-12">
        {/* subtle ambient grid */}
        <div
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.45]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(0,0,0,0.06) 1px, transparent 0)",
            backgroundSize: "22px 22px",
          }}
          aria-hidden
        />
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-border bg-surface p-8 shadow-card">
            <div className="text-center">
              <p className="text-[13px] font-medium text-subtle">Sign in</p>
              <h1 className={`${HEAD} mt-2 text-balance text-[2.5rem] leading-[1.05]`}>
                Welcome to <em className="text-primary">{brand.name}</em>
                <span className="text-primary">.</span>
              </h1>
              <p className="mt-3 text-sm text-muted">
                Two clicks. Your first tailored resume in thirty seconds.
              </p>
            </div>

            <div className="mt-8 flex justify-center">
              <GoogleSignInButton />
            </div>

            <div className="my-6 flex items-center gap-3 text-[13px] text-subtle">
              <span className="h-px flex-1 bg-border" />
              <span className={`${MONO} text-[11px]`}>or wait for magic links</span>
              <span className="h-px flex-1 bg-border" />
            </div>

            <button
              type="button"
              disabled
              className="flex w-full cursor-not-allowed items-center justify-center gap-3 rounded-md border border-border bg-surface-2/60 px-5 py-2.5 text-sm font-medium text-subtle"
            >
              <span className={`${MONO} text-[11px]`}>email · coming soon</span>
            </button>

            <p className="mt-7 text-center text-[13px] text-subtle">
              By continuing you agree to our{" "}
              <a href="#" className="text-fg underline underline-offset-4 hover:text-primary">
                Terms
              </a>{" "}
              and{" "}
              <a href="#" className="text-fg underline underline-offset-4 hover:text-primary">
                Privacy Policy
              </a>
              .
            </p>
          </div>

          <div className="mt-6 grid grid-cols-3 divide-x divide-border overflow-hidden rounded-xl border border-border bg-surface">
            {[
              { k: "30s", v: "to first resume" },
              { k: "$0", v: "during beta" },
              { k: "98%", v: "ATS pass-rate" },
            ].map((t) => (
              <div key={t.v} className="p-3 text-center">
                <div className="font-display text-xl text-fg">{t.k}</div>
                <div className="mt-0.5 text-[12px] text-subtle">{t.v}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
