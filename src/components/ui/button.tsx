import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "soft-lavender"
  | "soft-peach"
  | "soft-mint"
  | "ghost"
  | "icon";

type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-on-primary hover:bg-[#005a43] active:scale-[0.98]",
  secondary:
    "bg-secondary text-on-secondary hover:bg-[#4e3886] active:scale-[0.98]",
  "soft-lavender":
    "bg-lavender-soft text-deep-purple hover:bg-[#e5dbfd] active:scale-[0.98]",
  "soft-peach":
    "bg-peach-soft text-tertiary hover:bg-[#fbe0d6] active:scale-[0.98]",
  "soft-mint":
    "bg-mint-soft text-primary hover:bg-[#d3f2e4] active:scale-[0.98]",
  ghost:
    "bg-transparent text-deep-purple-muted hover:bg-surface-container-low hover:text-deep-purple",
  icon: "border border-outline-variant bg-surface-card text-deep-purple shadow-card hover:bg-surface-low active:scale-[0.96]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-[13px] gap-1.5",
  md: "h-11 px-5 text-[14px] gap-2",
  lg: "h-12 px-6 text-[15px] gap-2",
  icon: "h-10 w-10 p-0",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "primary", size = "md", type = "button", ...props },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-semibold transition-[transform,background-color,color,opacity] duration-120 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
          variantClasses[variant],
          sizeClasses[variant === "icon" ? "icon" : size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
