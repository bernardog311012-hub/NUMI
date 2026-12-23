import * as React from "react";
import { cn } from "@/lib/utils";

type CardTone = "default" | "lavender" | "mint" | "yellow" | "peach";

const toneClasses: Record<CardTone, string> = {
  default: "bg-surface-card border-outline-variant",
  lavender: "bg-lavender-soft border-[#dfd4fc]",
  mint: "bg-mint-soft border-[#c7ecd9]",
  yellow: "bg-yellow-soft border-[#f9e4ab]",
  peach: "bg-peach-soft border-[#f7d8ce]",
};

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
}

export function Card({
  className,
  tone = "default",
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "card-hover rounded-[24px] border p-5 shadow-card",
        toneClasses[tone],
        className
      )}
      {...props}
    />
  );
}

export function CardTile({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[16px] border border-outline-variant/60 bg-surface-card p-3.5",
        className
      )}
      {...props}
    />
  );
}
