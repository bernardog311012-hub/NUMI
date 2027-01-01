import Link from "next/link";
import { ArrowRight, ChevronRight, Lock } from "lucide-react";
import { AppHeader } from "@/components/layout/app-header";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { ProgressBar } from "@/components/ui/progress";
import { getModuleIconBg, ModuleIcon } from "@/components/features/learn/module-icon";
import { buildModulesWithProgress, type LearningModuleRecord } from "@/lib/domain/learning";
import { getCachedLearningCatalog } from "@/lib/services/catalog-cache";
import { getCurrentProfile, getCurrentUser, getServerSupabase } from "@/lib/supabase/auth-cache";

// Módulos considerados avançados (disponíveis apenas para Plus / Family).
const ADVANCED_MODULE_SLUGS = new Set(["juros-compostos", "renda-fixa"]);

export const dynamic = "force-dynamic";

export default async function AprenderPage() {
  const [supabase, user, cachedCatalog, profile] = await Promise.all([
    getServerSupabase(),
    getCurrentUser(),
    getCachedLearningCatalog(),
    getCurrentProfile(),
  ]);

  const isFree = profile?.plan === "free";

  let modules = cachedCatalog.modules as LearningModuleRecord[];
  let lessons = cachedCatalog.lessons as { id: string; module_id: string }[];
  const completedIds = new Set<string>();

  if (supabase && user) {
    const [progRes, fallbackMod, fallbackLesson] = await Promise.all([
      supabase.from("user_lesson_progress").select("lesson_id").eq("user_id", user.id),
      modules.length === 0
        ? supabase
            .from("learning_modules")
            .select("id, slug, title, subtitle, duration_minutes, order_index, color_token, icon_name, xp_reward")
            .order("order_index", { ascending: true })
        : Promise.resolve({ data: null }),
      lessons.length === 0
        ? supabase.from("learning_lessons").select("id, module_id")
        : Promise.resolve({ data: null }),
    ]);

    for (const row of progRes.data ?? []) completedIds.add(row.lesson_id);
    if (fallbackMod.data) modules = fallbackMod.data as LearningModuleRecord[];
    if (fallbackLesson.data) lessons = fallbackLesson.data as { id: string; module_id: string }[];
  }

  // Gratuito: esconde módulos avançados. Plus/Family veem tudo.
  const visibleModules = isFree ? modules.filter((m) => !ADVANCED_MODULE_SLUGS.has(m.slug)) : modules;

  const enriched = buildModulesWithProgress(visibleModules, lessons, completedIds);
  const completedModulesCount = enriched.filter((m) => m.status === "completed").length;
  const totalModules = enriched.length;
  const overallPercent = totalModules > 0 ? Math.round((completedModulesCount / totalModules) * 100) : 0;
  const nextModule = enriched.find((m) => m.status === "in_progress") ?? enriched.find((m) => m.status === "new") ?? null;

  return (
    <>
      <AppHeader title="Aprender" subtitle="Educação financeira prática" />
      <main className="main-bottom-pad mx-auto w-full max-w-5xl space-y-5 px-5 pt-5 lg:px-8 lg:pt-6">
        {isFree && ADVANCED_MODULE_SLUGS.size > 0 && (
          <Card tone="peach" className="border border-peach/60 animate-card-in stagger-1">
            <div className="flex items-start gap-3">
              <Lock className="h-4 w-4 shrink-0 text-tertiary mt-0.5" />
              <div className="min-w-0">
                <p className="text-[13px] text-deep-purple">
                  Alguns conteúdos avançados estão disponíveis no plano NUMI Plus (ou superior).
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
        )}
        <Card tone="mint" className="animate-card-in stagger-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[13px] font-medium text-on-primary-container/80">Sua jornada de conhecimento</p>
              <p className="font-display mt-1 text-[22px] font-bold text-deep-purple tabular-nums">
                {completedModulesCount} de {totalModules} módulos concluídos
              </p>
            </div>
            <span className="font-display text-[20px] font-bold text-primary tabular-nums">{overallPercent}%</span>
          </div>
          <ProgressBar value={overallPercent} tone="primary" className="mt-4" />
        </Card>

        <section aria-label="Trilhas de estudo" className="animate-card-in stagger-2">
          <h2 className="font-display mb-3 text-[18px] font-bold text-deep-purple">Trilhas de estudo</h2>
          <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
            {enriched.map((mod) => {
              if (nextModule?.id === mod.id) {
                return (
                  <Card key={mod.id} tone="lavender" className="lg:col-span-2">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-surface-card text-secondary shadow-card">
                        <ModuleIcon name={mod.icon_name} className="h-6 w-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-[17px] font-bold text-deep-purple">{mod.title}</h3>
                          <Chip tone="neutral" className="bg-surface-card text-secondary">
                            {mod.status === "in_progress" ? `${mod.percent}%` : `${mod.duration_minutes} min`}
                          </Chip>
                        </div>
                        <p className="mt-1 text-[13px] text-deep-purple-muted">{mod.subtitle}</p>
                      </div>
                    </div>
                    <ProgressBar value={mod.percent} tone="secondary" className="mt-4" />
                    <Link
                      href={`/aprender/${mod.slug}`}
                      prefetch={true}
                      className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-full bg-secondary px-8 text-[15px] font-semibold text-on-secondary transition-transform hover:bg-[#4e3886] active:scale-[0.98] sm:w-auto"
                    >
                      {mod.status === "in_progress" ? "Continuar lição" : "Começar lição"}
                    </Link>
                  </Card>
                );
              }
              return (
                <Link key={mod.id} href={`/aprender/${mod.slug}`} prefetch={true} className="block">
                  <Card className="flex h-full items-center gap-3.5 p-4">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${getModuleIconBg(mod.color_token)}`}>
                      <ModuleIcon name={mod.icon_name} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display truncate text-[16px] font-bold text-deep-purple">{mod.title}</h3>
                        {mod.status === "completed" ? <Chip tone="mint">100%</Chip> : <Chip tone="neutral">{mod.duration_minutes} min</Chip>}
                      </div>
                      <p className="mt-0.5 truncate text-[13px] text-deep-purple-muted">{mod.subtitle}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-deep-purple-muted" />
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}
