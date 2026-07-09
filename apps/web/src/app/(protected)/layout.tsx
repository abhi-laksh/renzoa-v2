import { redirect } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import { readSessionCookie } from "@/lib/auth/cookie";
import { AppSidebar } from "@/components/app-sidebar";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const token = await readSessionCookie();
  if (!token) {
    redirect("/login");
  }
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <div className="flex flex-1 flex-col">
        <header className="flex h-14 items-center border-b border-[#d9c9ad] bg-[#fdf8ec] px-6">
          <Link href="/" className="font-serif text-lg font-semibold text-[#5a3825]">
            Renzoa
          </Link>
        </header>
        <main className="flex-1 bg-[#f6efe2]">{children}</main>
      </div>
    </div>
  );
}
