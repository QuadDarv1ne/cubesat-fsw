"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, RotateCcw, ChevronRight } from "lucide-react";
import type { QuizQuestion } from "@/lib/course/types";
import { Button } from "@/components/ui/button";

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35 },
};

const LETTERS = ["А", "Б", "В", "Г"];

export function QuizLesson({ quiz, onFinish }: { quiz: QuizQuestion[]; onFinish: () => void }) {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = quiz[idx];
  const answered = selected !== null;

  function choose(i: number) {
    if (answered) return;
    setSelected(i);
    if (i === q.correct) setScore((s) => s + 1);
  }

  function next() {
    if (idx + 1 < quiz.length) {
      setIdx(idx + 1);
      setSelected(null);
    } else {
      setDone(true);
      onFinish();
    }
  }

  function restart() {
    setIdx(0);
    setSelected(null);
    setScore(0);
    setDone(false);
  }

  if (done) {
    const pct = Math.round((score / quiz.length) * 100);
    const verdict =
      pct >= 90 ? "Превосходно! Полётная готовность." :
      pct >= 70 ? "Хороший результат. Загляните в разъяснения к промахам." :
      pct >= 50 ? "Середина пути: вернитесь к разборам задач в модулях 3–9." :
      "Стоит вернуться к теории — курс никуда не убежит.";
    return (
      <motion.div {...fadeUp} className="rounded-lg border border-[#1C3244] bg-[#0B1626] p-6 sm:p-10">
        <div className="text-center">
          <div className="font-mono text-5xl font-bold text-[#37DCF2]">
            {score}<span className="text-2xl text-[#5B7085]">/{quiz.length}</span>
          </div>
          <div className="mt-2 font-mono text-sm text-[#8CA3B8]">{pct} % правильных ответов</div>
          <p className="mt-4 text-sm text-[#B9CBD9]">{verdict}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Button onClick={restart} variant="outline" className="border-[#2C5D74] bg-[#0B1626] text-[#37DCF2] hover:bg-[#12354a] hover:text-[#37DCF2]">
              <RotateCcw className="h-4 w-4" /> Пройти заново
            </Button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* прогресс квиза */}
      <div className="flex items-center gap-4">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#0B1626]">
          <div
            className="h-full rounded-full bg-[#37DCF2] transition-all duration-500"
            style={{ width: `${((idx + (answered ? 1 : 0)) / quiz.length) * 100}%` }}
          />
        </div>
        <span className="shrink-0 font-mono text-xs text-[#8CA3B8]">
          {idx + 1} / {quiz.length} · счёт {score}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={idx} {...fadeUp} className="rounded-lg border border-[#1C3244] bg-[#0B1626] p-5 sm:p-7">
          <h3 className="text-base font-semibold leading-snug text-[#E6EEF5] sm:text-lg">{q.q}</h3>
          <div className="mt-5 space-y-2.5">
            {q.options.map((opt, i) => {
              const isCorrect = i === q.correct;
              const isSelected = i === selected;
              let cls = "border-[#1C3244] bg-[#0E1F30] text-[#B9CBD9] hover:border-[#2C5D74] hover:text-[#E6EEF5]";
              if (answered) {
                if (isCorrect) cls = "border-[#34D399]/70 bg-[#0B1616] text-[#34D399]";
                else if (isSelected) cls = "border-[#E8593F]/70 bg-[#170D0C] text-[#E8593F]";
                else cls = "border-[#12202E] bg-[#0B1626] text-[#5B7085]";
              }
              return (
                <button
                  key={i}
                  onClick={() => choose(i)}
                  disabled={answered}
                  className={`flex w-full items-start gap-3 rounded-lg border p-3.5 text-left text-sm leading-snug transition-colors ${cls} ${answered ? "cursor-default" : "cursor-pointer"}`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-current font-mono text-xs">
                    {LETTERS[i]}
                  </span>
                  <span className="pt-0.5">{opt}</span>
                  {answered && isCorrect ? <CheckCircle2 className="ml-auto h-4 w-4 shrink-0" /> : null}
                  {answered && isSelected && !isCorrect ? <XCircle className="ml-auto h-4 w-4 shrink-0" /> : null}
                </button>
              );
            })}
          </div>

          <AnimatePresence>
            {answered ? (
              <motion.div {...fadeUp} className="mt-5 rounded-lg border border-[#2C5D74]/50 bg-[#0E1F30] p-4">
                <div className={`font-mono text-xs font-semibold ${selected === q.correct ? "text-[#34D399]" : "text-[#E8A15C]"}`}>
                  {selected === q.correct ? "Верно" : "Неверно — правильный ответ выделен зелёным"}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#B9CBD9]">{q.explain}</p>
                <Button
                  onClick={next}
                  size="sm"
                  className="mt-4 bg-[#12354a] text-[#37DCF2] hover:bg-[#1b4867]"
                >
                  {idx + 1 < quiz.length ? "Следующий вопрос" : "Завершить квиз"}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
