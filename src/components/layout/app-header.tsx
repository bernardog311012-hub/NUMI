import Link from "next/link";
import { Bell, User } from "lucide-react";
import { NumiMascot } from "@/components/brand/numi-mascot";

interface AppHeaderProps {
  title: string;
  subtitle: string;
  hasUnreadNotifications?: boolean;
}

export function AppHeader({
  title,
  subtitle,
  hasUnreadNotifications = true,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-outline-variant/50 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 py-3.5 lg:px-8 lg:py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="lg:hidden">
            <NumiMascot badge size="md" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display truncate text-[20px] font-bold leading-tight text-deep-purple lg:text-[24px]">
              {title}
            </h1>
            <p className="truncate text-[12px] font-medium text-deep-purple-muted lg:text-[13px]">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            aria-label="Notificações"
            className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-outline-variant bg-surface-card text-deep-purple shadow-card transition-transform duration-120 hover:bg-surface-low active:scale-[0.96]"
          >
            <Bell className="h-[19px] w-[19px]" strokeWidth={2} />
            {hasUnreadNotifications && (
              <span
                className="absolute right-2.5 top-2 h-2 w-2 rounded-full bg-peach ring-2 ring-surface-card"
                aria-hidden="true"
              />
            )}
          </button>

          <Link
            href="/perfil"
            aria-label="Abrir perfil"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-lavender-soft text-secondary ring-2 ring-lavender/60 transition-transform duration-120 hover:scale-[1.03] active:scale-[0.96]"
          >
            <User className="h-5 w-5" strokeWidth={2.1} />
          </Link>
        </div>
      </div>
    </header>
  );
}
