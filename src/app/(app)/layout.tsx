import { AppShell } from "@/components/layout/app-shell";
import { getCurrentProfile } from "@/lib/supabase/auth-cache";

export default async function AppGroupLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  return <AppShell userName={profile?.display_name ?? "Meu perfil"}>{children}</AppShell>;
}
