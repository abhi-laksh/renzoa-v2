"use client";

import { useAuth } from "@/hooks/useAuth";
import { LinkedInUrlForm } from "@/features/linkedin-sync/components/LinkedInUrlForm";

export const dynamic = "force-dynamic";

export default function ProfilePage() {
  const { user, isLoading } = useAuth();

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#2a1a10]">Profile</h1>
      </div>

      {isLoading ? (
        <div className="h-20 animate-pulse rounded-xl bg-[#2a1a10]/5" />
      ) : user ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#2a1a10]/10 bg-white p-6">
            <h2 className="font-semibold text-[#2a1a10]">Account</h2>
            <div className="mt-3 space-y-2 text-sm">
              {user.name && (
                <div className="flex gap-2">
                  <span className="text-[#2a1a10]/50 w-20">Name</span>
                  <span className="text-[#2a1a10]">{user.name}</span>
                </div>
              )}
              <div className="flex gap-2">
                <span className="text-[#2a1a10]/50 w-20">Email</span>
                <span className="text-[#2a1a10]">{user.email}</span>
              </div>
            </div>
          </div>

          <LinkedInUrlForm />
        </div>
      ) : null}
    </div>
  );
}
