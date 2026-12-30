import { DesktopSidebar } from "./desktop-sidebar";
import { BottomNav } from "./bottom-nav";

export function AppShell({ children, userName }: { children: React.ReactNode; userName?: string }) {
  return (
    <div className="min-h-dvh bg-background">
      <DesktopSidebar userName={userName} />
      <div className="lg:pl-[260px]">{children}</div>
      <BottomNav />
    </div>
  );
}
