"use client";

import { memo, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User } from "lucide-react";
import { cn } from "@/lib/utils";
import { NumiMascot } from "@/components/brand/numi-mascot";
import { NAV_ITEMS } from "./nav-items";

const ITEM_HEIGHT_PX = 44;
const ITEM_GAP_PX = 6;

export const DesktopSidebar = memo(function DesktopSidebar({
  userName = "Meu perfil",
}: {
  userName?: string;
}) {
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const currentTarget = pendingHref ?? pathname;
  const activeIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) =>
      item.href === "/" ? currentTarget === "/" : currentTarget.startsWith(item.href)
    )
  );

  return (
    <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-[260px] lg:flex-col lg:border-r lg:border-outline-variant/80 lg:bg-surface-card lg:px-5 lg:py-6">
      <Link
        href="/"
        prefetch={true}
        onClick={() => {
          if (pathname !== "/") setPendingHref("/");
        }}
        className="mb-8 flex items-center gap-3 px-2 transition-transform duration-150 hover:scale-[1.01] active:scale-[0.98]"
      >
        <NumiMascot badge size="md" className="animate-float" />
        <div className="min-w-0">
          <div className="font-display text-[22px] font-bold tracking-tight text-deep-purple leading-none">NUMI</div>
          <div className="mt-1 text-[11px] font-medium text-deep-purple-muted">Aprenda. Organize. Evolua.</div>
        </div>
      </Link>

      <nav aria-label="Navegação lateral" className="relative flex flex-1 flex-col gap-1.5">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 rounded-full bg-mint-soft shadow-[0_2px_12px_rgba(110,203,167,0.28)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{
            height: `${ITEM_HEIGHT_PX}px`,
            transform: `translateY(${activeIndex * (ITEM_HEIGHT_PX + ITEM_GAP_PX)}px)`,
          }}
        />
        {NAV_ITEMS.map((item, idx) => {
          const isActive = idx === activeIndex;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              onClick={() => {
                if (item.href !== pathname) setPendingHref(item.href);
              }}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative z-10 flex h-[44px] items-center gap-3 rounded-full px-4 text-[14px] font-semibold transition-[color,transform] duration-150 ease-out active:scale-[0.97]",
                isActive ? "text-primary" : "text-deep-purple-muted hover:bg-surface-low/60 hover:text-deep-purple"
              )}
            >
              <Icon
                className={cn("h-[19px] w-[19px] transition-transform duration-200", isActive ? "scale-110" : "")}
                strokeWidth={isActive ? 2.3 : 1.9}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-outline-variant/70 pt-4">
        <Link
          href="/perfil"
          prefetch={true}
          className="flex items-center gap-3 rounded-2xl p-2 transition-[background-color,transform] duration-150 hover:bg-surface-low active:scale-[0.98]"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lavender-soft text-secondary ring-2 ring-lavender/50">
            <User className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-deep-purple">{userName}</p>
            <p className="truncate text-[12px] text-deep-purple-muted">Ver perfil</p>
          </div>
        </Link>
      </div>
    </aside>
  );
});
