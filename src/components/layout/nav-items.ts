import {
  Flag,
  GraduationCap,
  Home,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Início", icon: Home },
  { href: "/dinheiro", label: "Dinheiro", icon: Wallet },
  { href: "/metas", label: "Metas", icon: Flag },
  { href: "/evolucao", label: "Evolução", icon: TrendingUp },
  { href: "/aprender", label: "Aprender", icon: GraduationCap },
];
