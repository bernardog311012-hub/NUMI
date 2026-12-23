"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Sparkles,
  XCircle,
} from "lucide-react";
import { completeLessonAction } from "@/actions/learning";
import type {
  LearningLessonRecord,
  LearningModuleRecord,
} from "@/lib/domain/learning";
import { NumiMascot } from "@/components/brand/numi-mascot";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { ProgressBar } from "@/components/ui/progress";

interface LessonReaderProps {
  moduleData: LearningModuleRecord;
  lesson: LearningLessonRecord;
  alreadyCompleted: boolean;
}

export function LessonReader({
  moduleData,
  lesson,
  alreadyCompleted,
}: LessonReaderProps) {
  const blocks = lesson.content_blocks ?? [];
  const quiz = lesson.quiz_question;
  const totalSteps = blocks.length + (quiz ? 1 : 0);

  const [step, setStep] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [completed, setCompleted] = useState(alreadyCompleted && totalSteps === 0);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isQuizStep = Boolean(quiz) && step === blocks.length;
  const progressPercent = completed
    ? 100
    : Math.round(((step + 1) / Math.max(1, totalSteps)) * 100);

  const handleFinish = (score: number) => {
    setSaveError(null);
    startTransition(async () => {
      const res = await completeLessonAction(
        lesson.id,
        moduleData.slug,
        score
      );
      if (res.error) {
        setSaveError(res.error);
        return;
      }
      setCompleted(true);
    });
  };

  const handleCheckAnswer = () => {
    if (selectedOption === null || !quiz) return;
    setAnswered(true);
  };

  if (completed) {
    return (
      <div className="space-y-5">
        <Card tone="mint" className="animate-pop-in flex flex-col items-center py-10 text-center">
          <NumiMascot badge size="lg" mood="happy" />
          <Chip tone="yellow" className="mt-4">
            <Sparkles className="h-3.5 w-3.5" />
            +{moduleData.xp_reward} pts
          </Chip>
          <h2 className="font-display mt-3 text-[24px] font-bold text-deep-purple">
            Trilha concluída!
          </h2>
          <p className="mt-1.5 max-w-sm text-[14px] text-deep-purple-muted">
            Você completou <strong className="text-deep-purple">{moduleData.title}</strong>.
            Cada passo conta na sua evolução financeira!
          </p>
          <Link
            href="/aprender"
            className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-8 text-[15px] font-semibold text-on-primary transition-transform hover:bg-[#005a43] active:scale-[0.98]"
          >
            Voltar para trilhas
          </Link>
        </Card>
      </div>
    );
  }

  const currentBlock = blocks[step];
  const isCorrect =
    quiz && selectedOption !== null && selectedOption === quiz.correctIndex;

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[12px] font-semibold text-deep-purple-muted">
          <span>
            {isQuizStep
              ? "Quiz rápido"
              : `Parte ${step + 1} de ${blocks.length}`}
          </span>
          <span className="tabular-nums">{progressPercent}%</span>
        </div>
        <ProgressBar value={progressPercent} tone="secondary" size="sm" />
      </div>

      {!isQuizStep && currentBlock && (
        <Card className="space-y-4 p-6 sm:p-7">
          <Chip tone="lavender">{moduleData.title}</Chip>
          <h2 className="font-display text-[22px] font-bold leading-snug text-deep-purple sm:text-[24px]">
            {currentBlock.title}
          </h2>
          <p className="text-[15px] leading-relaxed text-deep-purple/90">
            {currentBlock.body}
          </p>

          <div className="flex items-center justify-between gap-3 pt-4">
            <Button
              variant="ghost"
              size="md"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              <ArrowLeft className="h-4 w-4" />
              Anterior
            </Button>

            {step < blocks.length - 1 || quiz ? (
              <Button
                variant="secondary"
                size="lg"
                onClick={() => setStep((s) => s + 1)}
              >
                {step === blocks.length - 1 && quiz
                  ? "Ir para o quiz"
                  : "Próximo"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                variant="primary"
                size="lg"
                disabled={isPending}
                onClick={() => handleFinish(100)}
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  "Concluir trilha"
                )}
              </Button>
            )}
          </div>
        </Card>
      )}

      {isQuizStep && quiz && (
        <Card className="space-y-5 p-6 sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <Chip tone="yellow">Desafio rápido</Chip>
            {alreadyCompleted && <Chip tone="mint">Já concluída</Chip>}
          </div>

          <h2 className="font-display text-[20px] font-bold leading-snug text-deep-purple sm:text-[22px]">
            {quiz.question}
          </h2>

          <div className="space-y-2.5">
            {quiz.options.map((opt, idx) => {
              const selected = selectedOption === idx;
              let style =
                "border-outline-variant bg-surface-card text-deep-purple hover:bg-surface-low";

              if (answered) {
                if (idx === quiz.correctIndex) {
                  style = "border-primary bg-mint-soft text-primary";
                } else if (selected) {
                  style = "border-tertiary bg-peach-soft text-tertiary";
                } else {
                  style = "border-outline-variant/60 bg-surface-low text-deep-purple-muted opacity-70";
                }
              } else if (selected) {
                style = "border-secondary bg-lavender-soft text-secondary";
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={answered}
                  onClick={() => setSelectedOption(idx)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-[14px] font-medium transition-colors ${style}`}
                >
                  <span>{opt}</span>
                  {answered && idx === quiz.correctIndex && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                  )}
                  {answered && selected && idx !== quiz.correctIndex && (
                    <XCircle className="h-5 w-5 shrink-0 text-tertiary" />
                  )}
                </button>
              );
            })}
          </div>

          {answered && (
            <div
              className={`rounded-2xl p-4 text-[13px] leading-relaxed ${
                isCorrect
                  ? "bg-mint-soft text-on-primary-container"
                  : "bg-peach-soft text-on-tertiary-container"
              }`}
            >
              <strong className="font-semibold">
                {isCorrect ? "Mandou bem! " : "Quase lá! "}
              </strong>
              {quiz.explanation}
            </div>
          )}

          {saveError && (
            <div
              role="alert"
              className="rounded-2xl border border-error/25 bg-error-container/70 px-4 py-2.5 text-[13px] font-medium text-on-error-container"
            >
              {saveError}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2">
            <Button
              variant="ghost"
              size="md"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <ArrowLeft className="h-4 w-4" />
              Revisar
            </Button>

            {!answered ? (
              <Button
                variant="secondary"
                size="lg"
                disabled={selectedOption === null}
                onClick={handleCheckAnswer}
              >
                Verificar resposta
              </Button>
            ) : (
              <Button
                variant="primary"
                size="lg"
                disabled={isPending}
                onClick={() => handleFinish(isCorrect ? 100 : 70)}
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    Concluir trilha
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
