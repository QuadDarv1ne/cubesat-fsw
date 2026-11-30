"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lightbulb, ChevronRight, CheckCircle2, AlertTriangle } from "lucide-react";
import type { Problem } from "@/lib/course/types";
import { LessonBlocks } from "./lesson-content";
import { CodeBlock } from "@/components/mission/code-block";
import { Button } from "@/components/ui/button";

function Difficulty({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span className="flex items-center gap-1" title={`Сложность ${level} из 3`}>
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className={`h-1.5 w-4 rounded-sm ${i <= level ? "bg-[#E8A15C]" : "bg-[#1C3244]"}`}
        />
      ))}
    </span>
  );
}

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35 },
};

export function ProblemLesson({ problem, solved, onSolve }: {
  problem: Problem;
  solved: boolean;
  onSolve: () => void;
}) {
  const [hintsShown, setHintsShown] = useState(0);
  const [stepsShown, setStepsShown] = useState(0);
  const hintsLeft = problem.hints.length - hintsShown;
  const allStepsShown = stepsShown >= problem.steps.length;

  return (
    <div className="space-y-8">
      {/* шапка задачи */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded border border-[#E8A15C]/50 bg-[#181209] px-2.5 py-1 font-mono text-xs text-[#E8A15C]">
          {problem.topic}
        </span>
        <Difficulty level={problem.difficulty} />
        {solved ? (
          <span className="flex items-center gap-1.5 font-mono text-xs text-[#34D399]">
            <CheckCircle2 className="h-3.5 w-3.5" /> решено
          </span>
        ) : null}
      </div>

      {/* условие */}
      <section>
        <h3 className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#37DCF2]">
          <span className="flex h-5 w-5 items-center justify-center rounded border border-[#2C5D74] text-[10px]">1</span>
          Условие
        </h3>
        <LessonBlocks blocks={problem.statement} />
      </section>

      {/* подсказки */}
      <section>
        <h3 className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#37DCF2]">
          <span className="flex h-5 w-5 items-center justify-center rounded border border-[#2C5D74] text-[10px]">2</span>
          Подсказки
        </h3>
        {hintsShown === 0 ? (
          <p className="text-sm text-[#5B7085]">
            Сначала попробуйте решить самостоятельно. Подсказки открываются по одной — от общего направления к конкретике.
          </p>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {problem.hints.slice(0, hintsShown).map((h, i) => (
                <motion.div key={i} {...fadeUp} className="flex gap-3 rounded-lg border border-[#2C5D74]/50 bg-[#0B1626] p-4">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#E8A15C]" />
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wide text-[#5B7085]">Подсказка {i + 1}</div>
                    <p className="mt-1 text-sm leading-relaxed text-[#B9CBD9]">{h}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
        {hintsLeft > 0 ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setHintsShown((v) => v + 1)}
            className="mt-3 border-[#2C5D74] bg-[#0B1626] text-[#E8A15C] hover:bg-[#12354a] hover:text-[#E8A15C]"
          >
            <Lightbulb className="h-4 w-4" />
            Открыть подсказку (осталось {hintsLeft})
          </Button>
        ) : null}
      </section>

      {/* пошаговый разбор */}
      <section>
        <h3 className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#37DCF2]">
          <span className="flex h-5 w-5 items-center justify-center rounded border border-[#2C5D74] text-[10px]">3</span>
          Пошаговый разбор
        </h3>
        {stepsShown === 0 ? (
          <div className="rounded-lg border border-dashed border-[#1C3244] bg-[#0B1626]/60 p-6 text-center">
            <p className="text-sm text-[#8CA3B8]">
              Готовы сверить ход мысли? Разбор открывается по шагам — можно остановиться в любой момент.
            </p>
            <Button
              size="sm"
              onClick={() => setStepsShown(1)}
              className="mt-4 bg-[#12354a] text-[#37DCF2] hover:bg-[#1b4867]"
            >
              Начать разбор <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {problem.steps.slice(0, stepsShown).map((s, i) => (
                <motion.div
                  key={i}
                  {...fadeUp}
                  className="rounded-lg border border-[#1C3244] bg-[#0B1626] p-4 sm:p-5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#12354a] font-mono text-xs font-semibold text-[#37DCF2]">
                      {i + 1}
                    </span>
                    <h4 className="text-sm font-semibold text-[#E6EEF5]">{s.title}</h4>
                  </div>
                  <p className="mt-3 pl-9 text-sm leading-relaxed text-[#B9CBD9]">{s.text}</p>
                  {s.code ? (
                    <div className="mt-3 pl-0 sm:pl-9">
                      <CodeBlock caption={s.code.caption} code={s.code.code} lang={s.code.lang} />
                    </div>
                  ) : null}
                </motion.div>
              ))}
            </AnimatePresence>
            {!allStepsShown ? (
              <Button
                size="sm"
                onClick={() => setStepsShown((v) => v + 1)}
                className="bg-[#12354a] text-[#37DCF2] hover:bg-[#1b4867]"
              >
                Следующий шаг ({stepsShown}/{problem.steps.length}) <ChevronRight className="h-4 w-4" />
              </Button>
            ) : null}
          </div>
        )}
      </section>

      {/* итог и ошибки */}
      <AnimatePresence>
        {allStepsShown ? (
          <motion.section {...fadeUp} className="space-y-4">
            <div className="rounded-lg border border-[#34D399]/40 bg-[#0B1616] p-4 sm:p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wide text-[#34D399]">
                <CheckCircle2 className="h-4 w-4" /> Итоговый ответ
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#B9CBD9]">{problem.answer}</p>
            </div>
            <div className="rounded-lg border border-[#E8593F]/40 bg-[#170D0C] p-4 sm:p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wide text-[#E8593F]">
                <AlertTriangle className="h-4 w-4" /> Типичные ошибки
              </div>
              <ul className="mt-2 space-y-2">
                {problem.pitfalls.map((p, i) => (
                  <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-[#B9CBD9]">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-[#E8593F]" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            {!solved ? (
              <Button
                onClick={onSolve}
                className="w-full bg-[#34D399]/90 text-[#04110B] hover:bg-[#34D399] sm:w-auto"
              >
                <CheckCircle2 className="h-4 w-4" /> Отметить задачу решённой
              </Button>
            ) : null}
          </motion.section>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
