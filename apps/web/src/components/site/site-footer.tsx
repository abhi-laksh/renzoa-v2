import Link from "next/link";
import { brand } from "@/components/landing/content";
import { MONO } from "./theme";
import { Wordmark } from "./wordmark";

const COLS = [
  {
    g: "Product",
    items: [
      { l: "Features", h: "/#product" },
      { l: "Editor", h: "/#editor" },
      { l: "Pricing", h: "/pricing" },
      { l: "Changelog", h: "/#changelog" },
    ],
  },
  {
    g: "Resources",
    items: [
      { l: "Blog", h: "/blogs" },
      { l: "Guides", h: "/blogs" },
      { l: "Help", h: "#" },
      { l: "Contact", h: "#" },
    ],
  },
  {
    g: "Company",
    items: [
      { l: "About", h: "/about" },
      { l: "Careers", h: "#" },
      { l: "Press", h: "#" },
    ],
  },
  {
    g: "Legal",
    items: [
      { l: "Privacy", h: "#" },
      { l: "Terms", h: "#" },
      { l: "Security", h: "#" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[1.5fr_repeat(4,1fr)]">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-xs text-sm text-muted">
            Resume that writes itself. Tailored to every job, in seconds.
          </p>
        </div>
        {COLS.map((g) => (
          <div key={g.g}>
            <div className={`${MONO} text-[11px] text-subtle`}>{g.g}</div>
            <ul className="mt-3 space-y-2">
              {g.items.map((i) => (
                <li key={i.l}>
                  <Link
                    href={i.h}
                    className="text-sm text-muted transition-colors duration-150 hover:text-fg cursor-pointer"
                  >
                    {i.l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-5 text-[13px] text-subtle md:flex-row">
          <span>© {new Date().getFullYear()} {brand.name}</span>
          <span className={`${MONO} text-[11px]`}>v0.4 · beta</span>
        </div>
      </div>
    </footer>
  );
}
