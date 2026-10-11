"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useUiStore } from "@/lib/stores/ui";
import { trpc } from "@/lib/trpc/client";
import { clearToken } from "@/lib/trpc/links";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5 shrink-0"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/resumes",
    label: "Resumes",
    icon: (
      <Icon>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5M9 13h6M9 17h6" />
      </Icon>
    ),
  },
  {
    href: "/jobs",
    label: "Jobs",
    icon: (
      <Icon>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" />
      </Icon>
    ),
  },
  {
    href: "/cover-letters",
    label: "Cover Letters",
    icon: (
      <Icon>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </Icon>
    ),
  },
  {
    href: "/profile",
    label: "Profile",
    icon: (
      <Icon>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </Icon>
    ),
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const utils = trpc.useUtils();
  const storedCollapsed = useUiStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = useUiStore((s) => s.setSidebarCollapsed);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const collapsed = mounted && storedCollapsed;

  const signOut = trpc.auth.signOut.useMutation({
    onSettled() {
      clearToken();
      utils.invalidate();
      router.replace("/login");
    },
  });

  return (
    <aside
      className={cn(
        "sticky top-0 flex h-screen shrink-0 flex-col border-r border-[#5a3825]/15 bg-[#fbf6ea] text-[#2a1a10] transition-[width] duration-200",
        collapsed ? "w-[72px]" : "w-60",
      )}
    >
      <div className={cn("flex h-16 items-center gap-3 px-4", collapsed && "justify-center px-0")}>
        <Link href="/resumes" className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#5a3825] font-serif text-lg font-semibold text-[#f5ecdc]">
            R
          </span>
          {!collapsed && <span className="font-serif text-xl tracking-tight">Renzoa</span>}
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                collapsed && "justify-center px-0",
                active
                  ? "bg-[#5a3825] text-[#f5ecdc]"
                  : "text-[#2a1a10]/75 hover:bg-[#5a3825]/10 hover:text-[#2a1a10]",
              )}
            >
              {item.icon}
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-[#5a3825]/15 px-3 py-4">
        <button
          type="button"
          onClick={() => signOut.mutate()}
          disabled={signOut.isPending}
          title={collapsed ? "Sign out" : undefined}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#2a1a10]/75 transition-colors hover:bg-[#5a3825]/10 hover:text-[#2a1a10] disabled:opacity-50",
            collapsed && "justify-center px-0",
          )}
        >
          <Icon>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </Icon>
          {!collapsed && <span>{signOut.isPending ? "Signing out..." : "Sign out"}</span>}
        </button>
        <button
          type="button"
          onClick={() => setSidebarCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#2a1a10]/60 transition-colors hover:bg-[#5a3825]/10 hover:text-[#2a1a10]",
            collapsed && "justify-center px-0",
          )}
        >
          <Icon>
            <path d={collapsed ? "m9 6 6 6-6 6" : "m15 6-6 6 6 6"} />
          </Icon>
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
