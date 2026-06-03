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
    <div className="min-h-screen bg-bg text-fg">
      <SiteHeader />
      <main>{children}</main>
      {!hideFooter && <SiteFooter />}
    </div>
  );
}
