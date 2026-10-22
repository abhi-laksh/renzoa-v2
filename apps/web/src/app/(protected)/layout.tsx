import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { readSessionCookie } from "@/lib/auth/cookie";
import { AppNav } from "@/components/site/AppNav";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const token = await readSessionCookie();
  if (!token) {
    redirect("/login");
  }
  return (
    <div className="min-h-screen bg-[#fbf6ea] text-[#2a1a10]">
      <AppNav />
      <main>{children}</main>
    </div>
  );
}