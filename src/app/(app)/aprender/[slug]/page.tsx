import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import { LessonReader } from "@/components/features/learn/lesson-reader";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import type { LearningLessonRecord, LearningModuleRecord } from "@/lib/domain/learning";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/auth-cache";
import { UpgradePrompt } from "@/components/features/plans/upgrade-prompt";

// Módulos avançados (requerem Plus / Family).
const ADVANCED_MODULE_SLUGS = new Set(["juros-compostos", "renda-fixa"]);

export const dynamic = "force-dynamic";

export default async function ModuleLessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isSupabaseConfigured()) notFound();
  const supabase = await createClient();
  const profile = await getCurrentProfile();
  const isFree = profile?.plan === "free";

  // getUser e módulo são independentes → executam em paralelo (1ª onda)
  const [userRes, modRes] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("learning_modules").select("id, slug, title, subtitle, duration_minutes, order_index, color_token, icon_name, xp_reward").eq("slug", slug).maybeSingle(),
  ]);

  const { data: { user } } = userRes;
  const mod = modRes.data as LearningModuleRecord | null;
  if (!mod) notFound();

  // Gratuito não acessa módulos avançados diretamente por URL.
  if (isFree && ADVANCED_MODULE_SLUGS.has(mod.slug)) {
    return (
      <div className="min-h-dvh bg-background">
        <header className="sticky top-0 z-20 border-b border-outline-variant/50 bg-background/90 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-5 py-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <Link href="/aprender" prefetch={true} aria-label="Voltar para trilhas" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-card text-deep-purple shadow-card hover:bg-surface-low active:scale-[0.96]"><ArrowLeft className="h-5 w-5" /></Link>
              <div className="min-w-0"><h1 className="font-display truncate text-[18px] font-bold text-deep-purple">{mod.title}</h1><p className="truncate text-[12px] text-deep-purple-muted">{mod.duration_minutes} min de leitura</p></div>
            </div>
            <Chip tone="yellow">+{mod.xp_reward} pts</Chip>
          </div>
        </header>
        <main className="main-bottom-pad mx-auto w-full max-w-2xl px-5 pt-6">
          <Card tone="peach" className="border border-peach/60">
            <div className="flex items-start gap-3 p-6">
              <Lock className="h-5 w-5 shrink-0 text-tertiary mt-0.5" />
              <div className="min-w-0">
                <p className="text-[13px] text-deep-purple">
                  Este conteúdo está disponível no plano NUMI Plus (ou superior).
                </p>
                <Link
                  href="/planos"
                  className="mt-2 inline-flex items-center gap-1 text-[13px] font-semibold text-secondary hover:underline"
                >
                  Conhecer os planos<ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  // 2ª onda: lições dependem do module_id (apenas a primeira, já exibida)
  const { data: lessons } = await supabase
    .from("learning_lessons")
    .select("id, module_id, title, content_blocks, quiz_question, order_index")
    .eq("module_id", mod.id)
    .order("order_index", { ascending: true })
    .limit(1);
  const lesson = (lessons?.[0] ?? null) as LearningLessonRecord | null;

  // 3ª onda: progresso depende do user.id + lesson.id
  let alreadyCompleted = false;
  if (user && lesson) {
    const { data: prog } = await supabase
      .from("user_lesson_progress")
      .select("id")
      .eq("user_id", user.id)
      .eq("lesson_id", lesson.id)
      .maybeSingle();
    alreadyCompleted = Boolean(prog);
  }

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-20 border-b border-outline-variant/50 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/aprender" prefetch={true} aria-label="Voltar para trilhas" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-card text-deep-purple shadow-card hover:bg-surface-low active:scale-[0.96]"><ArrowLeft className="h-5 w-5" /></Link>
            <div className="min-w-0"><h1 className="font-display truncate text-[18px] font-bold text-deep-purple">{mod.title}</h1><p className="truncate text-[12px] text-deep-purple-muted">{mod.duration_minutes} min de leitura</p></div>
          </div>
          <Chip tone="yellow">+{mod.xp_reward} pts</Chip>
        </div>
      </header>
      <main className="main-bottom-pad mx-auto w-full max-w-2xl px-5 pt-6">
        {!lesson ? (
          <Card className="p-6 text-center"><h2 className="font-display text-[18px] font-bold text-deep-purple">Lição ainda não publicada</h2><p className="mt-2 text-[13px] text-deep-purple-muted">Execute o seed de lições no SQL Editor do Supabase.</p></Card>
        ) : (
          <LessonReader moduleData={mod as LearningModuleRecord} lesson={lesson} alreadyCompleted={alreadyCompleted} />
        )}
      </main>
    </div>
  );
}
