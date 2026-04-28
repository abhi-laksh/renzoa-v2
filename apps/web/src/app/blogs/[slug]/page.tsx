import Link from "next/link";
import { notFound } from "next/navigation";
import { brand } from "@/components/landing/content";
import { getAllPosts, getAllSlugs, getPostBySlug } from "@/lib/blogs";
import { SiteShell } from "@/components/site/site-shell";
import { HEAD, TINT, TINT_SOFT, SHADOW_CTA } from "@/components/site/theme";

type Params = { slug: string };

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: `${brand.name} — Post not found` };
  return {
    title: `${post.title} — ${brand.name}`,
    description: post.excerpt,
  };
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const all = getAllPosts();
  const idx = all.findIndex((p) => p.slug === slug);
  const next = idx >= 0 ? all[(idx + 1) % all.length] : undefined;
  const prev = idx >= 0 ? all[(idx - 1 + all.length) % all.length] : undefined;

  return (
    <SiteShell>
      <article>
        {/* header */}
        <header className="border-b border-[#2a1a10]/10">
          <div className="mx-auto max-w-3xl px-6 pb-12 pt-20 md:pt-28">
            <Link
              href="/blogs"
              className="font-mono text-xs uppercase tracking-[0.25em] text-[#2a1a10]/55 hover:text-[#2a1a10]"
            >
              ← All posts
            </Link>
            <div className="mt-6 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em]">
              <span className="rounded-md bg-[#5a3825]/10 px-2 py-0.5" style={{ color: TINT }}>{post.tag}</span>
              <span className="text-[#2a1a10]/55">{fmtDate(post.date)}</span>
              <span className="text-[#2a1a10]/40">·</span>
              <span className="text-[#2a1a10]/55">{post.readTime}</span>
            </div>
            <h1 className={`${HEAD} mt-5 text-balance text-4xl italic leading-[1.05] md:text-6xl`}>
              {post.title}
            </h1>
            <p className="mt-5 text-lg text-[#2a1a10]/70 md:text-xl">{post.excerpt}</p>
            <div className="mt-8 flex items-center gap-3">
              <span
                className="grid size-10 place-items-center rounded-full font-serif text-[#f5ecdc]"
                style={{ background: TINT }}
              >
                {post.author.name.charAt(0)}
              </span>
              <div>
                <div className="text-sm font-semibold">{post.author.name}</div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/55">
                  {post.author.role}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* body */}
        <div className="mx-auto max-w-3xl px-6 py-16">
          <div className="space-y-6 text-lg leading-[1.8] text-[#2a1a10]/85">
            {post.body.map((para, i) => (
              <p key={i} className={i === 0 ? "first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-7xl first-letter:leading-[0.85]" : ""}>
                {para}
              </p>
            ))}
          </div>

          {/* in-article CTA */}
          <aside className="mt-16 rounded-3xl border border-white/70 bg-white/55 p-8 backdrop-blur">
            <div className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: TINT }}>Try it</div>
            <h3 className={`${HEAD} mt-3 text-3xl italic md:text-4xl`}>
              Stop reading.{" "}
              <span className="not-italic bg-clip-text text-transparent" style={{ backgroundImage: `linear-gradient(120deg, ${TINT}, ${TINT_SOFT})` }}>
                Tailor a resume.
              </span>
            </h3>
            <p className="mt-3 max-w-md text-[#2a1a10]/70">
              Free during beta. Two clicks to your first tailored resume.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-block rounded-full px-6 py-3 text-sm font-semibold text-[#f5ecdc] transition hover:translate-y-[-1px]"
              style={{ background: TINT, boxShadow: SHADOW_CTA }}
            >
              Get started — it&apos;s free →
            </Link>
          </aside>
        </div>

        {/* prev / next */}
        <nav className="border-t border-[#2a1a10]/10">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-px bg-[#2a1a10]/10 md:grid-cols-2">
            {prev && (
              <Link
                href={`/blogs/${prev.slug}`}
                className="group flex flex-col bg-[#fbf6ea] p-8 transition hover:bg-white"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#2a1a10]/55">← Previous</span>
                <span className={`${HEAD} mt-3 text-2xl italic transition group-hover:translate-x-[-2px]`}>
                  {prev.title}
                </span>
                <span className="mt-2 text-sm text-[#2a1a10]/65">{prev.excerpt}</span>
              </Link>
            )}
            {next && (
              <Link
                href={`/blogs/${next.slug}`}
                className="group flex flex-col bg-[#fbf6ea] p-8 text-right transition hover:bg-white md:items-end"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#2a1a10]/55">Next →</span>
                <span className={`${HEAD} mt-3 text-2xl italic transition group-hover:translate-x-[2px]`}>
                  {next.title}
                </span>
                <span className="mt-2 text-sm text-[#2a1a10]/65">{next.excerpt}</span>
              </Link>
            )}
          </div>
        </nav>
      </article>
    </SiteShell>
  );
}
