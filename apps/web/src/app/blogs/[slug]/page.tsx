import Link from "next/link";
import { notFound } from "next/navigation";
import { brand } from "@/components/landing/content";
import { getAllPosts, getAllSlugs, getPostBySlug } from "@/lib/blogs";
import { SiteShell } from "@/components/site/site-shell";
import { HEAD, MONO } from "@/components/site/theme";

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
        <header className="border-b border-border">
          <div className="mx-auto max-w-3xl px-6 pb-12 pt-16 md:pt-24">
            <Link
              href="/blogs"
              className={`${MONO} text-[11px] text-subtle hover:text-fg cursor-pointer`}
            >
              ← All posts
            </Link>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className={`${MONO} rounded-md bg-primary-soft px-2 py-0.5 text-[11px] text-primary`}>
                {post.tag}
              </span>
              <span className={`${MONO} text-[11px] text-subtle`}>{fmtDate(post.date)}</span>
              <span className="text-subtle">·</span>
              <span className={`${MONO} text-[11px] text-subtle`}>{post.readTime}</span>
            </div>
            <h1 className={`${HEAD} mt-4 text-balance text-4xl leading-[1.05] md:text-6xl`}>
              {post.title}
            </h1>
            <p className="mt-5 text-base text-muted md:text-lg">{post.excerpt}</p>
            <div className="mt-8 flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
                {post.author.name.charAt(0)}
              </span>
              <div>
                <div className="text-sm font-semibold">{post.author.name}</div>
                <div className={`${MONO} text-[11px] text-subtle`}>{post.author.role}</div>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-3xl px-6 py-14">
          <div className="space-y-5 text-base leading-relaxed text-fg/85 md:text-lg">
            {post.body.map((para, i) => (
              <p
                key={i}
                className={
                  i === 0
                    ? "first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-7xl first-letter:leading-[0.85] first-letter:text-primary"
                    : ""
                }
              >
                {para}
              </p>
            ))}
          </div>

          <aside className="mt-14 rounded-2xl border border-border bg-surface p-7">
            <div className={`${MONO} text-[11px] text-primary`}>Try it</div>
            <h3 className={`${HEAD} mt-3 text-2xl md:text-3xl`}>
              Stop reading. <em className="text-primary">Tailor a resume.</em>
            </h3>
            <p className="mt-3 max-w-md text-sm text-muted">
              Free during beta. Two clicks to your first tailored resume.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-zinc-800 cursor-pointer"
            >
              Get started — free
            </Link>
          </aside>
        </div>

        <nav className="border-t border-border">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-px overflow-hidden bg-border md:grid-cols-2">
            {prev && (
              <Link
                href={`/blogs/${prev.slug}`}
                className="group flex flex-col bg-surface p-8 transition-colors duration-150 hover:bg-primary-soft/40 cursor-pointer"
              >
                <span className={`${MONO} text-[11px] text-subtle`}>← Previous</span>
                <span className={`${HEAD} mt-3 text-xl text-fg`}>{prev.title}</span>
                <span className="mt-2 text-sm text-muted">{prev.excerpt}</span>
              </Link>
            )}
            {next && (
              <Link
                href={`/blogs/${next.slug}`}
                className="group flex flex-col bg-surface p-8 text-right transition-colors duration-150 hover:bg-primary-soft/40 md:items-end cursor-pointer"
              >
                <span className={`${MONO} text-[11px] text-subtle`}>Next →</span>
                <span className={`${HEAD} mt-3 text-xl text-fg`}>{next.title}</span>
                <span className="mt-2 text-sm text-muted">{next.excerpt}</span>
              </Link>
            )}
          </div>
        </nav>
      </article>
    </SiteShell>
  );
}
