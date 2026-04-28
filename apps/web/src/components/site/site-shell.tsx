import { Aurora } from "./aurora";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";

export function SiteShell({
  children,
  hideFooter = false,
}: {
  children: React.ReactNode;
  hideFooter?: boolean;
}) {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#f5ecdc] text-[#2a1a10]">
      <Aurora />
      <SiteHeader />
      <main>{children}</main>
      {!hideFooter && <SiteFooter />}
    </div>
  );
}
