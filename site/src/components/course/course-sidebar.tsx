"use client";

import { useMemo, useState } from "react";
import { BookOpen, Wrench, GraduationCap, BookMarked, CheckCircle2, Circle, Search, X } from "lucide-react";
import type { CourseModule, Lesson } from "@/lib/course/types";

const ICONS = {
  theory: BookOpen,
  problem: Wrench,
  quiz: GraduationCap,
  reference: BookMarked,
} as const;

function matchLesson(les: Lesson, q: string): boolean {
  return les.title.toLowerCase().includes(q);
}

export function CourseSidebar({ modules, current, completed, onSelect }: {
  modules: CourseModule[];
  current: string;
  completed: Set<string>;
  onSelect: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  /* фильтрация уроков по подстроке в названии; пустой запрос — обычное дерево */
  const filtered = useMemo(() => {
    if (!q) return modules;
    return modules
      .map((mod) => {
        const lessons = mod.lessons.filter((les) => matchLesson(les, q));
        return lessons.length > 0 ? { ...mod, lessons } : null;
      })
      .filter((mod): mod is CourseModule => mod !== null);
  }, [modules, q]);

  const totalHits = filtered.reduce((a, m) => a + m.lessons.length, 0);

  return (
    <div className="space-y-4">
      {/* поиск по урокам */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5B7085]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по урокам…"
          aria-label="Поиск по урокам курса"
          className="w-full rounded-md border border-[#1C3244] bg-[#0B1626] py-2 pl-8 pr-8 text-xs text-[#E6EEF5] placeholder:text-[#5B7085] outline-none transition-colors focus:border-[#2C5D74]"
        />
        {query ? (
          <button
            onClick={() => setQuery("")}
            aria-label="Очистить поиск"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#5B7085] transition-colors hover:text-[#E6EEF5]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {q && totalHits === 0 ? (
        <p className="px-2 py-4 text-xs leading-relaxed text-[#5B7085]">
          Ничего не найдено по запросу '{query.trim()}'. Попробуйте другое слово — например, 'CRC', 'телеметрия' или 'FreeRTOS'.
        </p>
      ) : null}

      {q && totalHits > 0 ? (
        <p className="px-2 font-mono text-[10px] uppercase tracking-widest text-[#5B7085]">
          Найдено: {totalHits}
        </p>
      ) : null}

      <nav aria-label="Содержание курса" className="space-y-5">
        {filtered.map((mod) => {
          const doneCount = mod.lessons.filter((l) => completed.has(l.id)).length;
          return (
            <div key={mod.id}>
              <div className="flex items-baseline justify-between gap-2 px-2">
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#5B7085]">
                  Модуль {mod.no}
                </div>
                <div className="font-mono text-[10px] text-[#5B7085]">
                  {doneCount}/{mod.lessons.length}
                </div>
              </div>
              <button
                onClick={() => onSelect(mod.lessons[0].id)}
                className="mt-1 w-full rounded-md px-2 py-1.5 text-left text-sm font-semibold text-[#E6EEF5] transition-colors hover:text-[#37DCF2]"
              >
                {mod.title}
              </button>
              <div className="mt-1 space-y-0.5">
                {mod.lessons.map((les) => {
                  const Icon = ICONS[les.kind];
                  const active = les.id === current;
                  const done = completed.has(les.id);
                  return (
                    <button
                      key={les.id}
                      onClick={() => onSelect(les.id)}
                      aria-current={active ? "page" : undefined}
                      className={`group flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left transition-colors ${
                        active ? "bg-[#12354a] text-[#37DCF2]" : "text-[#8CA3B8] hover:bg-[#0E1F30] hover:text-[#E6EEF5]"
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 shrink-0 text-[#3C5265]" />
                      )}
                      <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? "text-[#37DCF2]" : "text-[#3C5265] group-hover:text-[#8CA3B8]"}`} />
                      <span className="flex-1 text-xs leading-snug">
                        {highlight(les.title, q)}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-[#3C5265]">{les.minutes}м</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>
    </div>
  );
}

/* подсветка совпадений в названии урока */
function highlight(title: string, q: string) {
  if (!q) return title;
  const idx = title.toLowerCase().indexOf(q);
  if (idx < 0) return title;
  return (
    <>
      {title.slice(0, idx)}
      <mark className="bg-transparent text-[#37DCF2]">{title.slice(idx, idx + q.length)}</mark>
      {title.slice(idx + q.length)}
    </>
  );
}
