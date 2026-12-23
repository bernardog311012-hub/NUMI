import {
  Banknote,
  BookOpen,
  Bus,
  Gamepad2,
  Gift,
  PlusCircle,
  ShoppingBag,
  Sparkles,
  Tag,
  Utensils,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  gift: Gift,
  banknote: Banknote,
  sparkles: Sparkles,
  "plus-circle": PlusCircle,
  "gamepad-2": Gamepad2,
  utensils: Utensils,
  bus: Bus,
  "book-open": BookOpen,
  "shopping-bag": ShoppingBag,
};

export function CategoryIcon({
  name,
  className = "h-5 w-5",
}: {
  name?: string;
  className?: string;
}) {
  const Icon = (name && ICON_MAP[name]) || Tag;
  return <Icon className={className} strokeWidth={1.9} />;
}

export function getCategoryToneClasses(colorToken?: string, type?: string) {
  if (colorToken === "mint") return "bg-mint-soft text-primary";
  if (colorToken === "lavender") return "bg-lavender-soft text-secondary";
  if (colorToken === "peach") return "bg-peach-soft text-tertiary";
  if (colorToken === "yellow") return "bg-yellow-soft text-[#8A5A00]";
  return type === "income"
    ? "bg-mint-soft text-primary"
    : "bg-peach-soft text-tertiary";
}
