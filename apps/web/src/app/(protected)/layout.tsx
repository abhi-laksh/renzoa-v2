import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AppSidebar } from "@/components/shared/app-sidebar/AppSidebar";
import { readSessionCookie } from "@/lib/auth/cookie";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const token = await readSessionCookie();
  if (!token) {
    redirect("/login");
  }
  return (
    <div className="flex min-h-screen bg-[#f5ecdc] text-[#2a1a10]">
      <AppSidebar />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
