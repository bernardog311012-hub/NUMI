import {
  Bike,
  GraduationCap,
  Headphones,
  Laptop,
  PiggyBank,
  Plane,
  Smartphone,
  Target,
  type LucideIcon,
} from "lucide-react";

const GOAL_ICON_MAP: Record<string, LucideIcon> = {
  laptop: Laptop,
  smartphone: Smartphone,
  plane: Plane,
  "graduation-cap": GraduationCap,
  headphones: Headphones,
  bike: Bike,
  "piggy-bank": PiggyBank,
  target: Target,
};

export function GoalIcon({
  name,
  className = "h-8 w-8",
}: {
  name?: string;
  className?: string;
}) {
  const Icon = (name && GOAL_ICON_MAP[name]) || Target;
  return <Icon className={className} strokeWidth={1.75} />;
}

export function getGoalToneBadge(colorToken?: string) {
  if (colorToken === "lavender") return "bg-lavender-soft text-secondary";
  if (colorToken === "peach") return "bg-peach-soft text-tertiary";
  if (colorToken === "yellow") return "bg-yellow-soft text-[#8A5A00]";
  return "bg-mint-soft text-primary";
}

export function getGoalChipTone(
  colorToken?: string
): "mint" | "lavender" | "peach" | "yellow" {
  if (
    colorToken === "lavender" ||
    colorToken === "peach" ||
    colorToken === "yellow"
  ) {
    return colorToken;
  }
  return "mint";
}
