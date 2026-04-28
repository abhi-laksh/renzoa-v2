import Link from "next/link";
import { brand } from "@/components/landing/content";
import { HEAD, TINT } from "./theme";

const COLS = [
  {
    g: "Product",
    items: [
      { l: "Features", h: "/#product" },
      { l: "Pricing", h: "/pricing" },
      { l: "Changelog", h: "/#changelog" },
      { l: "Roadmap", h: "/blogs" },
      { l: "Status", h: "#" },
    ],
  },
  {
    g: "Resources",
    items: [
      { l: "Blog", h: "/blogs" },
      { l: "Guides", h: "/blogs" },
      { l: "Templates", h: "/blogs" },
      { l: "Help center", h: "#" },
      { l: "Contact", h: "#" },
    ],
  },
  {
    g: "Company",
    items: [
      { l: "About", h: "/about" },
      { l: "Careers", h: "#" },
      { l: "Brand", h: "#" },
      { l: "Press", h: "#" },
      { l: "Investors", h: "#" },
    ],
  },
  {
    g: "Legal",
    items: [
      { l: "Privacy", h: "#" },
      { l: "Terms", h: "#" },
      { l: "Security", h: "#" },
      { l: "DPA", h: "#" },
      { l: "Cookies", h: "#" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-[#2a1a10]/10">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-[1.5fr_repeat(4,1fr)]">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="grid size-7 place-items-center rounded-md font-serif text-sm text-[#f5ecdc]"
              style={{ background: TINT }}
            >
              R
            </span>
            <span className={`${HEAD} text-lg`}>{brand.name}</span>
          </div>
          <p className="mt-4 max-w-xs text-sm text-[#2a1a10]/60">
            Resume that writes itself. Tailored to every job, in seconds.
          </p>
          <div className="mt-5 flex gap-2">
            {["Tw", "Gh", "Li", "Yt"].map((s) => (
              <a
                key={s}
                href="#"
                className="grid size-8 place-items-center rounded-full border border-[#2a1a10]/15 text-xs text-[#2a1a10]/60 hover:bg-white/60"
              >
                {s}
              </a>
            ))}
          </div>
        </div>
        {COLS.map((g) => (
          <div key={g.g}>
            <div className="font-mono text-xs uppercase tracking-[0.2em]" style={{ color: TINT }}>
              {g.g}
            </div>
            <ul className="mt-3 space-y-2">
              {g.items.map((i) => (
                <li key={i.l}>
                  <Link href={i.h} className="text-sm text-[#2a1a10]/60 hover:text-[#2a1a10]">
                    {i.l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[#2a1a10]/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-6 text-xs text-[#2a1a10]/45 md:flex-row">
          <span>© {new Date().getFullYear()} {brand.name}. All rights reserved.</span>
          <span className="font-mono uppercase tracking-widest">Built at the edge · v0.4 · beta</span>
        </div>
      </div>
    </footer>
  );
}
