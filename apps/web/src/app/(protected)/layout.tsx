import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { readSessionCookie } from "@/lib/auth/cookie";
import { AppSidebar } from "@/components/shared/app-sidebar";
import { AppHeader } from "@/components/shared/app-header";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  const token = await readSessionCookie();
  if (!token) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-bg text-fg">
      <AppSidebar className="hidden md:sticky md:top-0 md:flex md:h-screen" />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
