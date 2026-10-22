"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TINT, TINT_SOFT, HEAD } from "./theme";

const links = [
  { href: "/resumes", label: "Resumes" },
  { href: "/jobs", label: "Jobs" },
  { href: "/cover-letters", label: "Cover Letters" },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav
      className="sticky top-0 z-20 border-b border-[#2a1a10]/10 bg-[#fbf6ea]/90 backdrop-blur"
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-6 py-3">
        <Link href="/resumes" className="flex items-center gap-2">
          <span
            className="grid size-6 place-items-center rounded-md font-serif text-xs text-[#f5ecdc]"
            style={{ background: TINT }}
          >
            R
          </span>
          <span className={`${HEAD} text-base`} style={{ color: TINT }}>
            Renzoa
          </span>
        </Link>

        <div className="flex items-center gap-1">
          {links.map((l) => {
            const active = pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "text-[#f5ecdc]"
                    : "text-[#2a1a10]/60 hover:text-[#2a1a10]"
                }`}
                style={active ? { background: TINT } : {}}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        <Link
          href="/login"
          className="text-xs font-mono uppercase tracking-widest text-[#2a1a10]/40 hover:text-[#2a1a10]/70"
          style={{ color: TINT_SOFT }}
        >
          Sign out
        </Link>
      </div>
    </nav>
  );
}