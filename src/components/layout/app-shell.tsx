import { DesktopSidebar } from "./desktop-sidebar";
import { BottomNav } from "./bottom-nav";

interface AppShellProps {
  children: React.ReactNode;
  userName?: string;
}

export function AppShell({ children, userName }: AppShellProps) {
  return (
    <div className="min-h-dvh bg-background">
      <DesktopSidebar userName={userName} />
      <div className="lg:pl-[260px]">{children}</div>
      <BottomNav />
    </div>
  );
}
