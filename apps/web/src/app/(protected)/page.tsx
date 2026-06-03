import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { NAV_ITEMS } from "@/components/app/nav-items";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const quickLinks = NAV_ITEMS.filter((item) => item.href !== "/");

  return (
    <div className="mx-auto w-full max-w-6xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-fg">Dashboard</h1>
        <p className="mt-2 text-sm text-slate-600">
          Jump into any workspace below. Everything Renzoa builds for you lives here.
        </p>
      </header>

      <section aria-label="Quick links">
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group flex h-full min-h-32 flex-col gap-3 rounded-lg border border-border bg-surface p-5 transition-colors duration-150 ease-out hover:border-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-bg text-primary transition-colors duration-150 ease-out group-hover:bg-primary group-hover:text-primary-fg"
                      aria-hidden="true"
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-slate-400 transition-colors duration-150 ease-out group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-fg">{item.label}</h2>
                    <p className="mt-1 text-sm text-slate-600">{item.description}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
