import { redirect } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import { readSessionCookie } from "@/lib/auth/cookie";

export const dynamic = "force-dynamic";

const NAV_LINKS = [
  { href: "/resumes", label: "Resumes" },
  { href: "/jobs", label: "Jobs" },
  { href: "/cover-letters", label: "Cover Letters" },
  { href: "/interview-qa", label: "Interview Q&A" },
  { href: "/profile", label: "Profile" },
];

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const token = await readSessionCookie();
  if (!token) {
    redirect("/login");
  }
  return (
    <div className="flex min-h-screen">
      <aside className="w-56 shrink-0 border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 flex flex-col">
        <div className="h-14 flex items-center px-4 border-b border-neutral-200 dark:border-neutral-800">
          <Link href="/" className="font-semibold text-sm tracking-tight">
            Renzoa
          </Link>
        </div>
        <nav className="flex-1 py-3 px-2 space-y-0.5">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="block rounded-md px-3 py-2 text-sm text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
