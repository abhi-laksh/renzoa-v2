import Link from "next/link";
import { Wordmark } from "./wordmark";

const NAV = [
  { l: "Product", h: "/#product" },
  { l: "Editor", h: "/#editor" },
  { l: "Pricing", h: "/pricing" },
  { l: "Changelog", h: "/#changelog" },
  { l: "Blog", h: "/blogs" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Wordmark />
        <nav className="hidden items-center gap-0.5 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.l}
              href={n.h}
              className="rounded-md px-3 py-1.5 text-sm text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-fg cursor-pointer"
            >
              {n.l}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <Link
            href="/login"
            className="hidden rounded-md px-3 py-1.5 text-sm text-muted transition-colors duration-150 hover:text-fg sm:inline cursor-pointer"
          >
            Sign in
          </Link>
          <Link
            href="/login"
            className="rounded-md bg-zinc-900 px-3.5 py-1.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-zinc-800 cursor-pointer"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
