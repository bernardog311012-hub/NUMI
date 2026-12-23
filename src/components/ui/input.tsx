import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-2xl border border-outline-variant bg-surface-card px-4 text-[14px] text-deep-purple placeholder:text-deep-purple-muted/70 transition-colors focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20 disabled:opacity-60",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";
