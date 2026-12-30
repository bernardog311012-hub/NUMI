import { loadProfileSummary } from "@/lib/services/profile-summary";

export async function ProfileName({ userId }: { userId: string }) {
  const profile = await loadProfileSummary(userId);
  return profile?.display_name || "Meu perfil";
}
