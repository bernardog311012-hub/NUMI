import {
  BookOpen,
  Brain,
  CalendarDays,
  Landmark,
  PiggyBank,
  Shield,
  TrendingUp,
  Workflow,
  type LucideIcon,
} from "lucide-react";

const MODULE_ICON_MAP: Record<string, LucideIcon> = {
  workflow: Workflow,
  "piggy-bank": PiggyBank,
  brain: Brain,
  "calendar-days": CalendarDays,
  "trending-up": TrendingUp,
  landmark: Landmark,
  shield: Shield,
  "book-open": BookOpen,
};

export function ModuleIcon({
  name,
  className = "h-5 w-5",
}: {
  name?: string;
  className?: string;
}) {
  const Icon = (name && MODULE_ICON_MAP[name]) || BookOpen;
  return <Icon className={className} strokeWidth={1.9} />;
}

export function getModuleIconBg(colorToken?: string) {
  if (colorToken === "lavender") return "bg-lavender-soft text-secondary";
  if (colorToken === "peach") return "bg-peach-soft text-tertiary";
  if (colorToken === "yellow") return "bg-yellow-soft text-[#8A5A00]";
  return "bg-mint-soft text-primary";
}
