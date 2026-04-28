import Link from "next/link";
import { brand } from "@/components/landing/content";
import { HEAD, TINT } from "./theme";

const NAV = [
  { l: "Product", h: "/#product" },
  { l: "Built for", h: "/#built-for" },
  { l: "Changelog", h: "/#changelog" },
  { l: "Pricing", h: "/pricing" },
  { l: "Blog", h: "/blogs" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-4 z-30 mx-auto w-full max-w-6xl px-4">
      <div className="rounded-full border border-white/65 bg-white/45 px-2 py-2 shadow-[0_8px_30px_-12px_rgba(90,56,37,0.25)] backdrop-blur-xl">
        <div className="flex items-center justify-between pl-3">
          <Link href="/" className="flex items-center gap-2">
            <span
              className="grid size-7 place-items-center rounded-md font-serif text-sm text-[#f5ecdc]"
              style={{ background: TINT }}
            >
              R
            </span>
            <span className={`${HEAD} text-lg`}>{brand.name}</span>
          </Link>
          <nav className="hidden gap-1 md:flex">
            {NAV.map((n) => (
              <Link
                key={n.l}
                href={n.h}
                className="rounded-full px-3 py-1.5 text-sm text-[#2a1a10]/70 transition hover:bg-white/60 hover:text-[#2a1a10]"
              >
                {n.l}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <Link
              href="/login"
              className="hidden rounded-full px-3 py-1.5 text-sm text-[#2a1a10]/70 hover:bg-white/60 hover:text-[#2a1a10] sm:inline"
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className="rounded-full px-4 py-1.5 text-sm font-semibold text-[#f5ecdc] shadow-md transition hover:translate-y-[-1px]"
              style={{ background: TINT }}
            >
              Get started
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
