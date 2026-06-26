import Link from "next/link";
import { brand } from "@/components/landing/content";
import { Aurora } from "@/components/site/aurora";
import { HEAD, TINT, TINT_SOFT, SHADOW_FLOAT } from "@/components/site/theme";
import { GoogleSignInButton } from "@/features/auth/components/GoogleSignInButton";
import { DevSignInButton } from "@/features/auth/components/DevSignInButton";

export const metadata = {
  title: `Sign in — ${brand.name}`,
  description: "Sign in with Google. Two clicks, 30 seconds to your first tailored resume.",
};

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f5ecdc] text-[#2a1a10]">
      <Aurora />

      <header className="absolute top-6 z-10 w-full">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <span
              className="grid size-7 place-items-center rounded-md font-serif text-sm text-[#f5ecdc]"
              style={{ background: TINT }}
            >
              R
            </span>
            <span className={`${HEAD} text-lg`}>{brand.name}</span>
          </Link>
          <Link href="/" className="text-sm text-[#2a1a10]/60 hover:text-[#2a1a10]">
            ← Back home
          </Link>
        </div>
      </header>

      <main className="relative grid min-h-screen items-center px-6 py-24">
        <div className="mx-auto w-full max-w-md">
          <div className="relative rounded-3xl border border-white/70 bg-white/55 p-9 backdrop-blur-2xl shadow-[0_50px_100px_-30px_rgba(90,56,37,0.4)]">
            <div className="absolute -inset-2 -z-10 rounded-[28px] bg-gradient-to-br from-[#c89a6a]/40 to-[#5a3825]/30 blur-xl" />

            <div className="text-center">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em]" style={{ color: TINT }}>
                Sign in · v0.4 beta
              </p>
              <h1 className={`${HEAD} mt-4 text-balance text-4xl italic leading-[1.05] md:text-5xl`}>
                Welcome to{" "}
                <span
                  className="not-italic bg-clip-text text-transparent"
                  style={{ backgroundImage: `linear-gradient(120deg, ${TINT}, ${TINT_SOFT})` }}
                >
                  {brand.name}.
                </span>
              </h1>
              <p className="mt-3 text-sm text-[#2a1a10]/70">
                Two clicks. Your first tailored resume in thirty seconds.
              </p>
            </div>

            <div
              className="mt-8 flex justify-center rounded-full p-1"
              style={{ boxShadow: SHADOW_FLOAT }}
            >
              <GoogleSignInButton />
            </div>

            <div className="my-7 flex items-center gap-3 text-xs text-[#2a1a10]/45">
              <span className="h-px flex-1 bg-[#2a1a10]/15" />
              <span className="font-mono uppercase tracking-widest">Or wait for magic links</span>
              <span className="h-px flex-1 bg-[#2a1a10]/15" />
            </div>

            <button
              type="button"
              disabled
              className="flex w-full cursor-not-allowed items-center justify-center gap-3 rounded-full border border-[#2a1a10]/15 bg-white/70 px-6 py-3.5 text-sm font-semibold text-[#2a1a10]/40"
            >
              <span className="font-mono text-xs uppercase tracking-widest">Email · coming soon</span>
            </button>

            <DevSignInButton />

            <p className="mt-7 text-center text-xs text-[#2a1a10]/55">
              By continuing you agree to our{" "}
              <a href="#" className="underline underline-offset-4">Terms</a> and{" "}
              <a href="#" className="underline underline-offset-4">Privacy Policy</a>.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              { k: "30s", v: "to first resume" },
              { k: "$0", v: "during beta" },
              { k: "98%", v: "ATS pass-rate" },
            ].map((t) => (
              <div
                key={t.v}
                className="rounded-2xl border border-[#2a1a10]/10 bg-white/45 p-4 text-center backdrop-blur"
              >
                <div className={`${HEAD} text-2xl italic`} style={{ color: TINT }}>
                  {t.k}
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-[#2a1a10]/55">
                  {t.v}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
