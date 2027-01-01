import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { getCurrentUser, getCurrentProfileCached } from "@/lib/supabase/auth-cache";

async function ProfileShell({
  userId,
  children,
}: {
  userId: string | null;
  children: React.ReactNode;
}) {
  const profile = userId ? await getCurrentProfileCached(userId) : null;
  return (
    <AppShell userName={profile?.display_name ?? "Meu perfil"}>
      {children}
    </AppShell>
  );
}

export default async function AppGroupLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <Suspense fallback={<AppShell userName="Meu perfil">{children}</AppShell>}>
      <ProfileShell userId={user?.id ?? null}>{children}</ProfileShell>
    </Suspense>
  );
}
