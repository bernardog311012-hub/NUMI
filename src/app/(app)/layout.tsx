import { AppShell } from "@/components/layout/app-shell";
import { ProfileName } from "@/components/layout/profile-name";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { Suspense, type ReactNode } from "react";

export default async function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let userName: ReactNode = "Meu perfil";

  if (isSupabaseConfigured()) {
    const supabase = await createClient("layout");
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      userName = (
        <Suspense fallback="Meu perfil">
          <ProfileName userId={user.id} />
        </Suspense>
      );
    }
  }

  return <AppShell userName={userName}>{children}</AppShell>;
}
