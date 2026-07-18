import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { readSessionCookie } from "@/lib/auth/cookie";
import { AppSidebar } from "@/components/shared/AppSidebar";
import { AppHeader } from "@/components/shared/AppHeader";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const token = await readSessionCookie();
  if (!token) {
    redirect("/login");
  }
  return (
    <div className="flex h-screen flex-col bg-[#f5ecdc]">
      <AppHeader />
      <div className="flex flex-1 overflow-hidden">
        <AppSidebar />
        <main className="flex-1 overflow-y-auto p-8">{children}</main>
      </div>
    </div>
  );
}
