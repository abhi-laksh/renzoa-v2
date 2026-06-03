import Link from "next/link";
import type { ReactNode } from "react";
import { MONO } from "@/components/site/theme";
import { Wordmark } from "@/components/site/wordmark";

const NAV: { l: string; h: string; icon: (p: { className?: string }) => React.ReactElement }[] = [
  { l: "Resumes", h: "/resumes", icon: IconDoc },
  { l: "Cover letters", h: "/cover-letters", icon: IconLetter },
  { l: "Jobs", h: "/jobs", icon: IconBriefcase },
  { l: "Interview Q&A", h: "/interview", icon: IconChat },
];

export function AppShell({
  children,
  active,
}: {
  children: ReactNode;
  active?: string;
}) {
  return (
    <div className="min-h-screen bg-bg text-fg">
      {/* App header */}
      <header className="sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur-md">
        <div className="flex h-14 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3">
            <Wordmark href="/resumes" />
            <span className="hidden h-4 w-px bg-border md:block" />
            <span className="hidden rounded-md bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-subtle md:inline-block">
              v0.4 beta
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-muted transition-colors duration-150 hover:border-border-strong hover:text-fg cursor-pointer"
            >
              Feedback
            </button>
            <button
              type="button"
              aria-label="Account"
              className="grid size-8 place-items-center rounded-full border border-border bg-surface text-sm font-semibold text-primary transition-colors duration-150 hover:border-border-strong cursor-pointer"
            >
              A
            </button>
          </div>
        </div>
      </header>

      <div className="grid md:grid-cols-[220px_1fr]">
        {/* Sidebar */}
        <aside className="hidden border-r border-border bg-surface/40 px-3 py-5 md:block">
          <nav className="space-y-0.5">
            {NAV.map((n) => {
              const isActive = active === n.l;
              const Icon = n.icon;
              return (
                <Link
                  key={n.l}
                  href={n.h}
                  className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? "bg-surface-2 font-medium text-fg"
                      : "text-muted hover:bg-surface-2/60 hover:text-fg"
                  }`}
                >
                  <Icon className="size-4" />
                  {n.l}
                </Link>
              );
            })}
          </nav>
          <div className="my-4 h-px bg-border" />
          <div className={`${MONO} px-2.5 text-[11px] text-subtle`}>Workspace</div>
          <nav className="mt-2 space-y-0.5">
            <Link
              href="/profile"
              className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-muted transition-colors duration-150 hover:bg-surface-2/60 hover:text-fg cursor-pointer"
            >
              <IconUser className="size-4" />
              Profile
            </Link>
            <Link
              href="/settings"
              className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-muted transition-colors duration-150 hover:bg-surface-2/60 hover:text-fg cursor-pointer"
            >
              <IconCog className="size-4" />
              Settings
            </Link>
          </nav>
        </aside>

        <main>{children}</main>
      </div>
    </div>
  );
}

function IconDoc({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </svg>
  );
}
function IconLetter({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}
function IconBriefcase({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12h18" />
    </svg>
  );
}
function IconChat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M21 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z" />
    </svg>
  );
}
function IconUser({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}
function IconCog({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <circle cx="12" cy="12" r="3" />
      <path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4.9a7 7 0 0 0-2.1-1.2L14 3h-4l-.4 2.5a7 7 0 0 0-2.1 1.2L5 5.8l-2 3.4 2 1.6A7 7 0 0 0 4.9 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-.9c.6.5 1.3 1 2.1 1.2L10 21h4l.4-2.5a7 7 0 0 0 2.1-1.2l2.4.9 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z" />
    </svg>
  );
}
