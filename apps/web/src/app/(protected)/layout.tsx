import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { readSessionCookie } from "@/lib/auth/cookie";
import { AppHeader } from "@/components/shared/app-header/AppHeader";
import { AppSidebar } from "@/components/shared/app-sidebar/AppSidebar";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const token = await readSessionCookie();
  if (!token) {
    redirect("/login");
  }
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <div className="flex flex-1">
        <AppSidebar />
        <div className="flex-1 overflow-auto">{children}</div>
      </div>
    </div>
  );
}
