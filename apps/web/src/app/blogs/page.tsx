import Link from "next/link";
import { brand } from "@/components/landing/content";
import { getAllPosts } from "@/lib/blogs";
import { SiteShell } from "@/components/site/site-shell";
import { HEAD, MONO } from "@/components/site/theme";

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
      <section>
        <div className="mx-auto max-w-4xl px-6 pb-12 pt-20 text-center md:pt-28">
          <p className={`${MONO} text-[11px] text-primary`}>The blog</p>
          <h1 className={`${HEAD} mt-4 text-balance text-5xl leading-[1.02] md:text-7xl`}>
            Field notes on
            <br />
            <em className="text-primary">getting hired honestly.</em>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base text-muted md:text-lg">
            Short essays on tailoring resumes, beating the ATS, and writing bullets recruiters actually read.
          </p>
        </div>
      </section>

      {hero && (
        <section>
          <div className="mx-auto max-w-6xl px-6 pb-10">
            <Link
              href={`/blogs/${hero.slug}`}
              className="group block rounded-2xl border border-border bg-surface p-8 transition-colors duration-150 hover:border-border-strong md:p-12 cursor-pointer"
            >
              <div className="grid items-center gap-8 md:grid-cols-[2fr_1fr]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`${MONO} rounded-md bg-primary px-2 py-0.5 text-[11px] text-primary-fg`}>
                      Featured
                    </span>
                    <span className={`${MONO} text-[11px] text-subtle`}>{hero.tag}</span>
                    <span className="text-subtle">·</span>
                    <span className={`${MONO} text-[11px] text-subtle`}>{fmtDate(hero.date)}</span>
                    <span className="text-subtle">·</span>
                    <span className={`${MONO} text-[11px] text-subtle`}>{hero.readTime}</span>
                  </div>
                  <h2 className={`${HEAD} mt-5 text-balance text-3xl leading-[1.05] md:text-5xl`}>
                    {hero.title}
                  </h2>
                  <p className="mt-4 max-w-xl text-sm text-muted md:text-base">{hero.excerpt}</p>
                  <div className="mt-6 flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
                      {hero.author.name.charAt(0)}
                    </span>
                    <div>
                      <div className="text-sm font-semibold">{hero.author.name}</div>
                      <div className={`${MONO} text-[11px] text-subtle`}>{hero.author.role}</div>
                    </div>
                  </div>
                </div>
                <div className="hidden md:block">
                  <div className="rounded-xl bg-primary-soft p-6 transition-transform duration-150 group-hover:translate-x-1">
                    <div className={`${MONO} text-[11px] text-primary`}>Read</div>
                    <div className="mt-2 font-display text-3xl text-primary">→</div>
                    <div className="mt-4 h-1 rounded bg-bg">
                      <div className="h-full w-full rounded bg-primary" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </section>
      )}

      <section>
        <div className="mx-auto max-w-6xl px-6 py-10">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((p) => (
              <Link
                key={p.slug}
                href={`/blogs/${p.slug}`}
                className="group flex h-full flex-col rounded-xl border border-border bg-surface p-6 transition-colors duration-150 hover:border-border-strong cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className={`${MONO} rounded-md bg-primary-soft px-2 py-0.5 text-[11px] text-primary`}>
                    {p.tag}
                  </span>
                  <span className={`${MONO} text-[11px] text-subtle`}>{fmtDate(p.date)}</span>
                </div>
                <h3 className={`${HEAD} mt-4 text-2xl leading-snug`}>{p.title}</h3>
                <p className="mt-3 flex-1 text-sm text-muted">{p.excerpt}</p>
                <div className="mt-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="grid size-7 place-items-center rounded-full bg-primary-soft text-[13px] font-semibold text-primary">
                      {p.author.name.charAt(0)}
                    </span>
                    <span className="text-[13px] text-muted">{p.author.name}</span>
                  </div>
                  <span className={`${MONO} text-[11px] text-primary transition-transform duration-150 group-hover:translate-x-1`}>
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
