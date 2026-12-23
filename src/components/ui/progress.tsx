import { cn } from "@/lib/utils";

type ProgressTone = "mint" | "primary" | "lavender" | "secondary" | "peach" | "yellow";

const barFill: Record<ProgressTone, string> = {
  mint: "bg-mint",
  primary: "bg-primary",
  lavender: "bg-lavender",
  secondary: "bg-secondary",
  peach: "bg-peach",
  yellow: "bg-yellow",
};

const barTrack: Record<ProgressTone, string> = {
  mint: "bg-mint-soft",
  primary: "bg-white/80",
  lavender: "bg-lavender-soft",
  secondary: "bg-white/80",
  peach: "bg-peach-soft",
  yellow: "bg-yellow-soft",
};

interface ProgressBarProps {
  value: number;
  tone?: ProgressTone;
  size?: "sm" | "md";
  className?: string;
}

export function ProgressBar({
  value,
  tone = "mint",
  size = "md",
  className,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-full",
        size === "sm" ? "h-2" : "h-2.5",
        barTrack[tone],
        className
      )}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
          barFill[tone]
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

interface ProgressRingProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  label?: string;
  className?: string;
}

export function ProgressRing({
  value,
  size = 76,
  strokeWidth = 8,
  color = "#6ECBA7",
  trackColor = "#E2F7EE",
  label,
  className,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        />
      </svg>
      <span className="font-display absolute text-[15px] font-bold text-deep-purple tabular-nums">
        {label ?? `${clamped}%`}
      </span>
    </div>
  );
}
