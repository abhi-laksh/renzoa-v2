import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { readSessionCookie } from "@/lib/auth/cookie";
import { AppSidebar } from "@/components/shared/app-sidebar";
import { AppHeader } from "@/components/shared/app-header";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const token = await readSessionCookie();
  if (!token) {
    redirect("/login");
  }
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <AppHeader />
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
