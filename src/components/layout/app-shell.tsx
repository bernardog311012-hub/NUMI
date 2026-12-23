import { DesktopSidebar } from "./desktop-sidebar";
import { DesktopSidebarBrand } from "./desktop-sidebar-brand";
import { BottomNav } from "./bottom-nav";

interface AppShellProps {
  children: React.ReactNode;
  userName?: React.ReactNode;
}

export function AppShell({ children, userName }: AppShellProps) {
  return (
    <div className="min-h-dvh bg-background">
      <DesktopSidebar userName={userName} brand={<DesktopSidebarBrand />} />
      <div className="lg:pl-[260px]">{children}</div>
      <BottomNav />
    </div>
  );
}
