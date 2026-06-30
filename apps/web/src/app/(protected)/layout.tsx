import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { readSessionCookie } from "@/lib/auth/cookie";
import { AppSidebar } from "@/components/shared/app-sidebar";
import { ProtectedHeader } from "@/components/shared/app-header";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const token = await readSessionCookie();
  if (!token) {
    redirect("/login");
  }
  return (
    <div className="flex min-h-screen bg-bg">
      <AppSidebar />
      <div className="flex flex-1 flex-col">
        <ProtectedHeader />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
