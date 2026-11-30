"use client";

import { BookOpen, Wrench, GraduationCap, BookMarked, CheckCircle2, Circle } from "lucide-react";
import type { CourseModule } from "@/lib/course/types";

const ICONS = {
  theory: BookOpen,
  problem: Wrench,
  quiz: GraduationCap,
  reference: BookMarked,
} as const;

export function CourseSidebar({ modules, current, completed, onSelect }: {
  modules: CourseModule[];
  current: string;
  completed: Set<string>;
  onSelect: (id: string) => void;
}) {
  return (
    <nav aria-label="Содержание курса" className="space-y-5">
      {modules.map((mod) => {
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
                    <span className="flex-1 text-xs leading-snug">{les.title}</span>
                    <span className="shrink-0 font-mono text-[10px] text-[#3C5265]">{les.minutes}м</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </nav>
  );
}
