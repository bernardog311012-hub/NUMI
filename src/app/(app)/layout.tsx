import { AppShell } from "@/components/layout/app-shell";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { loadProfileSummary } from "@/lib/services/profile-summary";

export default async function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let userName = "Meu perfil";

  if (isSupabaseConfigured()) {
    const supabase = await createClient("layout");
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const profile = await loadProfileSummary(user.id);

      if (profile?.display_name) {
        userName = profile.display_name;
      }
    }
  }

  return <AppShell userName={userName}>{children}</AppShell>;
}
