import * as React from "react";
import { cn } from "@/lib/utils";

type ChipTone = "mint" | "lavender" | "peach" | "yellow" | "neutral" | "dark";

const toneClasses: Record<ChipTone, string> = {
  mint: "bg-mint-soft text-primary",
  lavender: "bg-lavender-soft text-secondary",
  peach: "bg-peach-soft text-tertiary",
  yellow: "bg-yellow-soft text-[#8A5A00]",
  neutral: "bg-surface-card text-deep-purple-muted border border-outline-variant",
  dark: "bg-deep-purple text-cream",
};

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: ChipTone;
}

export function Chip({ className, tone = "neutral", ...props }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[12px] font-semibold leading-none",
        toneClasses[tone],
        className
      )}
      {...props}
    />
  );
}
