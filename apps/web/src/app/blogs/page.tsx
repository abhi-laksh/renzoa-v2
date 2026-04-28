import Link from "next/link";
import { brand } from "@/components/landing/content";
import { getAllPosts } from "@/lib/blogs";
import { SiteShell } from "@/components/site/site-shell";
import { HEAD, TINT, TINT_SOFT } from "@/components/site/theme";

export const metadata = {
  title: `Blog — ${brand.name}`,
  description: "Field notes on tailoring resumes, beating ATS, and writing honest bullets.",
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function BlogsPage() {
  const posts = getAllPosts();
  const [hero, ...rest] = posts;

  return (
    <SiteShell>
      {/* hero */}
      <section>
        <div className="mx-auto max-w-4xl px-6 pb-12 pt-24 text-center md:pt-32">
          <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: TINT }}>The blog</p>
          <h1 className={`${HEAD} mt-5 text-balance text-5xl leading-[1] md:text-7xl`}>
            Field notes on
            <br />
            <span
              className="italic bg-clip-text text-transparent"
              style={{ backgroundImage: `linear-gradient(120deg, ${TINT}, ${TINT_SOFT}, ${TINT})` }}
            >
              getting hired honestly.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-[#2a1a10]/70">
            Short essays on tailoring resumes, beating the ATS, and writing bullets recruiters actually read.
          </p>
        </div>
      </section>

      {/* featured */}
      {hero && (
        <section>
          <div className="mx-auto max-w-6xl px-6 pb-12">
            <Link
              href={`/blogs/${hero.slug}`}
              className="group relative block overflow-hidden rounded-3xl border border-white/70 bg-white/55 p-8 backdrop-blur shadow-[0_30px_60px_-30px_rgba(90,56,37,0.35)] transition hover:bg-white/70 md:p-12"
            >
              <div className="absolute -inset-x-12 -inset-y-6 -z-10 rounded-[40px] bg-gradient-to-tr from-[#c89a6a]/35 via-transparent to-[#5a3825]/25 blur-2xl" />
              <div className="grid items-center gap-8 md:grid-cols-[2fr_1fr]">
                <div>
                  <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em]">
                    <span className="rounded-full px-2 py-0.5 text-[#f5ecdc]" style={{ background: TINT }}>Featured</span>
                    <span className="text-[#2a1a10]/55">{hero.tag}</span>
                    <span className="text-[#2a1a10]/40">·</span>
                    <span className="text-[#2a1a10]/55">{fmtDate(hero.date)}</span>
                    <span className="text-[#2a1a10]/40">·</span>
                    <span className="text-[#2a1a10]/55">{hero.readTime}</span>
                  </div>
                  <h2 className={`${HEAD} mt-5 text-balance text-4xl italic leading-[1.05] md:text-5xl`}>
                    {hero.title}
                  </h2>
                  <p className="mt-4 max-w-xl text-[#2a1a10]/70">{hero.excerpt}</p>
                  <div className="mt-6 flex items-center gap-3">
                    <span
                      className="grid size-9 place-items-center rounded-full font-serif text-sm text-[#f5ecdc]"
                      style={{ background: TINT }}
                    >
                      {hero.author.name.charAt(0)}
                    </span>
                    <div>
                      <div className="text-sm font-semibold">{hero.author.name}</div>
                      <div className="font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/55">
                        {hero.author.role}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="hidden md:block">
                  <div className="rounded-2xl border border-[#2a1a10]/10 bg-[#fbf6ea] p-6 transition group-hover:translate-x-1">
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/50">Read</div>
                    <div className={`${HEAD} mt-2 text-3xl italic`} style={{ color: TINT }}>→</div>
                    <div className="mt-3 h-1 rounded bg-[#e9dcc1]">
                      <div className="h-full rounded" style={{ width: "100%", background: TINT }} />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </section>
      )}

      {/* index */}
      <section>
        <div className="mx-auto max-w-6xl px-6 py-12">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((p) => (
              <Link
                key={p.slug}
                href={`/blogs/${p.slug}`}
                className="group flex h-full flex-col rounded-2xl border border-[#2a1a10]/10 bg-[#fbf6ea] p-6 transition hover:bg-white"
              >
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em]">
                  <span className="rounded-md bg-[#5a3825]/10 px-2 py-0.5" style={{ color: TINT }}>{p.tag}</span>
                  <span className="text-[#2a1a10]/55">{fmtDate(p.date)}</span>
                </div>
                <h3 className={`${HEAD} mt-4 text-2xl italic leading-snug`}>{p.title}</h3>
                <p className="mt-3 flex-1 text-sm text-[#2a1a10]/70">{p.excerpt}</p>
                <div className="mt-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="grid size-7 place-items-center rounded-full font-serif text-xs text-[#f5ecdc]"
                      style={{ background: TINT }}
                    >
                      {p.author.name.charAt(0)}
                    </span>
                    <span className="text-xs text-[#2a1a10]/65">{p.author.name}</span>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/45 transition group-hover:translate-x-1" style={{ color: TINT }}>
                    {p.readTime} →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
