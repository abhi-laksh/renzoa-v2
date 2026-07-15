import { redirect } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import { readSessionCookie } from "@/lib/auth/cookie";

export const dynamic = "force-dynamic";

const NAV_ITEMS = [
  { href: "/resumes", label: "Resumes", icon: "📄" },
  { href: "/jobs", label: "Jobs", icon: "💼" },
  { href: "/cover-letters", label: "Cover Letters", icon: "✉️" },
  { href: "/profile", label: "Profile", icon: "👤" },
];

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const token = await readSessionCookie();
  if (!token) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen" style={{ background: "var(--bg)" }}>
      {/* Sidebar */}
      <aside
        className="hidden md:flex w-56 flex-col border-r py-6"
        style={{
          background: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        {/* Brand */}
        <div className="px-5 mb-8">
          <Link href="/" className="flex items-center gap-2">
            <span
              className="grid size-7 place-items-center rounded-md font-serif text-sm"
              style={{ background: "var(--primary)", color: "var(--primary-fg)" }}
            >
              R
            </span>
            <span className="font-serif font-semibold tracking-tight text-base">Renzoa</span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 space-y-0.5">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-black/5"
              style={{ color: "var(--fg)" }}
            >
              <span className="text-base leading-none">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Sign out */}
        <div className="px-3 pt-4 border-t" style={{ borderColor: "var(--border)" }}>
          <Link
            href="/login"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-black/5"
            style={{ color: "var(--muted)" }}
          >
            <span className="text-base leading-none">↩</span>
            Sign out
          </Link>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div
        className="md:hidden fixed top-0 left-0 right-0 z-20 flex items-center gap-3 px-4 py-3 border-b"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <Link href="/" className="flex items-center gap-2">
          <span
            className="grid size-6 place-items-center rounded font-serif text-xs"
            style={{ background: "var(--primary)", color: "var(--primary-fg)" }}
          >
            R
          </span>
          <span className="font-serif font-semibold tracking-tight text-sm">Renzoa</span>
        </Link>
        <nav className="ml-auto flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className="flex items-center justify-center size-8 rounded-md text-base transition-colors hover:bg-black/5"
            >
              {item.icon}
            </Link>
          ))}
        </nav>
      </div>

      {/* Page content */}
      <main className="flex-1 min-w-0 pt-14 md:pt-0">
        {children}
      </main>
    </div>
  );
}
