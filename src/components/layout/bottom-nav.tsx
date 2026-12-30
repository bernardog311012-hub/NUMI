"use client";

import { memo, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";

export const BottomNav = memo(function BottomNav() {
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
    <nav
      aria-label="Navegação principal"
      className="safe-pb fixed inset-x-0 bottom-0 z-40 border-t border-outline-variant/80 bg-surface-card/95 backdrop-blur-md shadow-nav lg:hidden"
    >
      <div className="relative mx-auto grid max-w-lg grid-cols-5 items-center px-2 pt-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-2 right-2 top-2 grid grid-cols-5"
        >
          <div
            className="flex h-8 items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          >
            <span className="h-8 w-12 rounded-full bg-mint-soft shadow-[0_2px_10px_rgba(110,203,167,0.35)]" />
          </div>
        </div>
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
                "relative z-10 flex flex-col items-center justify-center gap-1 rounded-2xl py-1 text-[11px] font-semibold transition-[color,transform] duration-150 ease-out active:scale-90",
                isActive ? "text-primary" : "text-deep-purple-muted hover:text-deep-purple"
              )}
            >
              <span
                className={cn(
                  "flex h-8 w-12 items-center justify-center rounded-full transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isActive ? "scale-110" : "scale-100"
                )}
              >
                <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.3 : 1.9} />
              </span>
              <span className="leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
});
