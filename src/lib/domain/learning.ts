export interface LessonContentBlock {
  title: string;
  body: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningModuleRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  duration_minutes: number;
  order_index: number;
  color_token: string;
  icon_name: string;
  xp_reward: number;
}

export interface LearningLessonRecord {
  id: string;
  module_id: string;
  title: string;
  content_blocks: LessonContentBlock[];
  quiz_question: QuizQuestion | null;
  order_index: number;
}

export interface ModuleWithProgress extends LearningModuleRecord {
  lessonCount: number;
  completedCount: number;
  percent: number;
  status: "completed" | "in_progress" | "new";
}

export function buildModulesWithProgress(
  modules: LearningModuleRecord[],
  lessons: { id: string; module_id: string }[],
  completedLessonIds: Set<string>
): ModuleWithProgress[] {
  const lessonsByModule = new Map<string, string[]>();
  for (const lesson of lessons) {
    const arr = lessonsByModule.get(lesson.module_id) ?? [];
    arr.push(lesson.id);
    lessonsByModule.set(lesson.module_id, arr);
  }

  return modules.map((mod) => {
    const modLessons = lessonsByModule.get(mod.id) ?? [];
    const lessonCount = modLessons.length;
    const completedCount = modLessons.filter((id) =>
      completedLessonIds.has(id)
    ).length;
    const percent =
      lessonCount > 0 ? Math.round((completedCount / lessonCount) * 100) : 0;

    let status: "completed" | "in_progress" | "new" = "new";
    if (lessonCount > 0 && completedCount >= lessonCount) {
      status = "completed";
    } else if (completedCount > 0) {
      status = "in_progress";
    }

    return {
      ...mod,
      lessonCount,
      completedCount,
      percent,
      status,
    };
  });
}
