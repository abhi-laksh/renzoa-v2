import { createServerTrpc } from "@/lib/trpc/server";
import { ProfileView } from "@/features/profile/components/ProfileView";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const trpc = await createServerTrpc();
  const user = await trpc.auth.me.query();

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
      <p className="mt-1 text-sm text-[#2a1a10]/60">Your account and LinkedIn sync settings.</p>

      <div className="mt-8">
        <ProfileView user={user} />
      </div>
    </div>
  );
}
