"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { QUESTIONS } from "@/data/questions";
import { calculateScores, getTypeCode } from "@/lib/diagnosis";
import type { Axis } from "@/data/questions";
import {
  trackDiagnosisStart,
  trackDiagnosisComplete,
  trackDiagnosisMilestone,
} from "@/lib/analytics";

const DOT_SIZES = [34, 30, 26, 30, 34];
const DOT_LABELS = ["反対", "", "中立", "", "同意"];
const STORAGE_KEY = "moyou_quiz_progress";

// Milestone positions for each axis boundary (question indexes)
const AXIS_BOUNDARIES: { axis: Axis; idx: number }[] = [];
{
  let lastAxis: Axis | null = null;
  QUESTIONS.forEach((q, i) => {
    if (q.axis !== lastAxis) {
      AXIS_BOUNDARIES.push({ axis: q.axis, idx: i });
      lastAxis = q.axis;
    }
  });
}

export default function QuizPage() {
  const router = useRouter();
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [transitioning, setTransitioning] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Restore progress on mount + track start
  useEffect(() => {
    let restored = false;
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (
          Array.isArray(data.answers) &&
          typeof data.currentQ === "number" &&
          data.answers.length === data.currentQ
        ) {
          setAnswers(data.answers);
          setCurrentQ(data.currentQ);
          restored = true;
        }
      }
    } catch {
      // ignore
    }
    if (!restored) {
      trackDiagnosisStart("full");
    }
    setHydrated(true);
  }, []);

  // Save progress on every change
  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ currentQ, answers })
      );
    } catch {
      // ignore
    }
  }, [currentQ, answers, hydrated]);

  const question = QUESTIONS[currentQ];
  const progress = ((currentQ) / QUESTIONS.length) * 100;

  const handleSelect = useCallback(
    (value: number) => {
      if (transitioning) return;
      setSelected(value);
      setTransitioning(true);

      setTimeout(() => {
        const newAnswers = [...answers, value];
        setAnswers(newAnswers);
        trackDiagnosisMilestone(currentQ + 1, "full");

        if (currentQ + 1 >= QUESTIONS.length) {
          // Complete -- clear quiz progress, persist result
          const scores = calculateScores(newAnswers);
          const code = getTypeCode(scores);
          const params = new URLSearchParams({
            O: scores.O.toFixed(3),
            C: scores.C.toFixed(3),
            E: scores.E.toFixed(3),
            A: scores.A.toFixed(3),
            N: scores.N.toFixed(3),
            code,
          });
          try {
            sessionStorage.removeItem(STORAGE_KEY);
            localStorage.setItem(
              "moyou_last_result",
              JSON.stringify({
                scores,
                code,
                takenAt: Date.now(),
                query: params.toString(),
              })
            );
          } catch {
            // ignore
          }
          trackDiagnosisComplete("full");
          router.push(`/result/?${params.toString()}`);
        } else {
          setCurrentQ(currentQ + 1);
          setSelected(null);
          setTransitioning(false);
        }
      }, 350);
    },
    [currentQ, answers, transitioning, router]
  );

  const handleBack = useCallback(() => {
    if (currentQ === 0 || transitioning) return;
    setCurrentQ(currentQ - 1);
    setAnswers(answers.slice(0, -1));
    setSelected(null);
  }, [currentQ, answers, transitioning]);

  return (
    <div className="min-h-dvh flex flex-col px-5 pt-6 pb-10">
      {/* Progress */}
      <div className="relative z-20 flex items-center gap-3 mb-2">
        <button
          onClick={handleBack}
          disabled={currentQ === 0}
          className="text-text-muted disabled:opacity-20 hover:text-accent transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center -ml-3"
          aria-label="前の質問へ"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <div className="flex-1 relative h-[4px]">
          <div className="absolute inset-0 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          {/* Axis milestone dots */}
          {AXIS_BOUNDARIES.map((b) => {
            const pos = (b.idx / QUESTIONS.length) * 100;
            const passed = currentQ >= b.idx;
            return (
              <div
                key={b.axis}
                className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-[7px] h-[7px] rounded-full border transition-all ${
                  passed
                    ? "bg-accent border-accent"
                    : "bg-bg border-text-muted/40"
                }`}
                style={{ left: `${pos}%` }}
                aria-hidden
              />
            );
          })}
        </div>
        <span
          className="text-xs text-text-muted tabular-nums min-w-[3rem] text-right"
          style={{ fontFamily: "var(--font-fredoka)" }}
        >
          {currentQ + 1}/{QUESTIONS.length}
        </span>
      </div>

      {/* Question */}
      <div className="flex-1 flex flex-col items-center justify-center gap-8 pb-16">
        <div
          key={currentQ}
          className={`flex flex-col items-center gap-10 w-full transition-all duration-300 ${
            transitioning
              ? "opacity-0 translate-y-3"
              : "opacity-100 translate-y-0"
          }`}
        >
          {/* Question text */}
          <h2
            className="text-lg font-medium text-center leading-relaxed px-2 min-h-[4rem] flex items-center"
            style={{ fontFamily: "var(--font-kiwi-maru)" }}
          >
            {question.text}
          </h2>

          {/* Scale */}
          <div className="w-full flex flex-col gap-4">
            {/* End labels */}
            <div className="flex justify-between text-xs text-text-muted px-1">
              <span className="max-w-[40%] leading-snug">
                {question.labels[0]}
              </span>
              <span className="max-w-[40%] leading-snug text-right">
                {question.labels[1]}
              </span>
            </div>

            {/* Dots with sub-labels */}
            <div className="flex justify-center items-center gap-[clamp(8px,4vw,24px)]">
              {DOT_SIZES.map((size, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      handleSelect(i);
                    }}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                    aria-label={DOT_LABELS[i] || `${i + 1}/5`}
                  >
                    <span
                      className={`block rounded-full border-2 transition-all duration-200 ${
                        selected === i
                          ? "border-accent bg-accent scale-110"
                          : "border-text-muted/45 bg-transparent hover:border-accent/70 active:scale-110"
                      }`}
                      style={{ width: size, height: size }}
                    />
                  </button>
                  <span className="text-[10px] text-text-muted/75 h-3">
                    {DOT_LABELS[i]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
