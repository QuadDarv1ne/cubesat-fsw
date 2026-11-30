"use client";

import { useEffect, useMemo, useState } from "react";
import { Menu, ChevronLeft, ChevronRight, CheckCircle2, Clock, BookOpen, Wrench, GraduationCap, BookMarked, Rocket, Satellite } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { CourseSidebar } from "@/components/course/course-sidebar";
import { LessonBlocks } from "@/components/course/lesson-content";
import { ProblemLesson } from "@/components/course/problem-lesson";
import { QuizLesson } from "@/components/course/quiz-lesson";
import { CodeBlock } from "@/components/mission/code-block";
import { renderInline } from "@/components/course/lesson-content";
import { COURSE_MODULES, ALL_LESSONS, TOTAL_LESSONS, COURSE_TOTAL_MINUTES, lessonById } from "@/lib/course";
import { REFERENCES } from "@/lib/article-data";

const TELEMETRY = [
  "SYS OK · OBC NOMINAL · EPS 4.12V",
  "ADCS DETUMBLE COMPLETE · B-DOT ACTIVE",
  "CSP TX 9600 baud · PKT 0x2F ACK",
  "cFS SB BUS · APPS 14 · MEM 2.1/8 MB",
];

const KIND_LABEL = {
  theory: "теория",
  problem: "задача с разбором",
  quiz: "квиз",
  reference: "справочник",
} as const;

const KIND_ICON = {
  theory: BookOpen,
  problem: Wrench,
  quiz: GraduationCap,
  reference: BookMarked,
} as const;

const STORAGE_KEY = "cubesat-course-progress";
const STORAGE_CURRENT = "cubesat-course-current";

function TelemetryTicker() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % TELEMETRY.length), 2600);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="font-mono text-[11px] text-[#37DCF2]">
      <span className="mr-2 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[#37DCF2]" />
      {TELEMETRY[i]}
    </div>
  );
}

/* ─────────────────── Стартовый экран ─────────────────── */

function StartView({ onStart, completed }: { onStart: (id: string) => void; completed: Set<string> }) {
  const problemsTotal = ALL_LESSONS.filter((x) => x.lesson.kind === "problem").length;
  const quizTotal = ALL_LESSONS.filter((x) => x.lesson.kind === "quiz").length;

  return (
    <div className="space-y-10">
      <section className="py-6 sm:py-10">
        <div className="mb-5"><TelemetryTicker /></div>
        <h1 className="max-w-3xl text-3xl font-bold leading-tight text-[#E6EEF5] sm:text-4xl">
          Бортовое ПО кубсатов:{" "}
          <span className="text-[#37DCF2]">курс с кодом и разбором задач</span>
        </h1>
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#8CA3B8] sm:text-base">
          Десять модулей: от стандарта CubeSat, архитектуры подсистем и радиационной стойкости до FreeRTOS, протокола CSP,
          NASA cFS и F Prime, телеметрии на Python и тестирования полётного кода. Внутри — интерактивные лаборатории
          (симулятор автомата режимов, конструктор заголовка CSP, калькулятор CRC, декодер бикона) и задачи с пошаговым
          разбором: джиттер телеметрии, утечка буферов, сторожевой таймер, диагностика по бикону и тест-план, ловящий скрытый баг.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Button onClick={() => onStart("1-1")} className="bg-[#12354a] text-[#37DCF2] hover:bg-[#1b4867]">
            <Rocket className="h-4 w-4" />
            {completed.size > 0 ? "Продолжить обучение" : "Начать обучение"}
          </Button>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { v: String(COURSE_MODULES.length), l: "модулей" },
            { v: String(TOTAL_LESSONS), l: "уроков и задач" },
            { v: String(problemsTotal), l: "задач с разбором" },
            { v: `${Math.round(COURSE_TOTAL_MINUTES / 60)} ч`, l: "средний темп" },
          ].map((s) => (
            <div key={s.l} className="rounded-lg border border-[#1C3244] bg-[#0B1626] p-4">
              <div className="font-mono text-xl font-semibold text-[#37DCF2]">{s.v}</div>
              <div className="mt-1 text-xs text-[#8CA3B8]">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 font-mono text-xs font-semibold uppercase tracking-widest text-[#37DCF2]">Программа курса</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {COURSE_MODULES.map((mod) => {
            const doneCount = mod.lessons.filter((l) => completed.has(l.id)).length;
            const pct = Math.round((doneCount / mod.lessons.length) * 100);
            return (
              <button
                key={mod.id}
                onClick={() => onStart(mod.lessons[0].id)}
                className="group rounded-lg border border-[#1C3244] bg-[#0B1626] p-5 text-left transition-colors hover:border-[#2C5D74]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#5B7085]">
                    Модуль {mod.no}
                  </span>
                  <span className="font-mono text-[10px] text-[#5B7085]">{doneCount}/{mod.lessons.length}</span>
                </div>
                <div className="mt-1.5 text-sm font-semibold text-[#E6EEF5] group-hover:text-[#37DCF2]">
                  {mod.title}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#8CA3B8]">{mod.summary}</p>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-[#0E1F30]">
                  <div className="h-full rounded-full bg-[#37DCF2] transition-all" style={{ width: `${pct}%` }} />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-lg border border-[#1C3244] bg-[#0B1626] p-5 sm:p-6">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-[#37DCF2]">Как учиться</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Теория с кодом", "Каждый урок — короткая теория и рабочий листинг на C/C++ или Python, как в реальных прошивках."],
            ["Задачи с разбором", "Условие → подсказки → пошаговое решение → типичные ошибки. Сначала решайте сами!"],
            ["Живые лаборатории", "Симулятор автомата режимов, конструктор заголовка CSP, калькулятор CRC и декодер бикона — всё считается прямо в браузере."],
            ["Навигация с клавиатуры", "Переключайте уроки стрелками ← и →; прогресс хранится в браузере и встретит вас на следующем визите."],
          ].map(([t, d]) => (
            <div key={t}>
              <div className="text-sm font-semibold text-[#E6EEF5]">{t}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#8CA3B8]">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ─────────────────── Экран урока ─────────────────── */

function LessonView({ id, completed, onComplete, onNavigate }: {
  id: string;
  completed: Set<string>;
  onComplete: (id: string) => void;
  onNavigate: (dir: -1 | 1) => void;
}) {
  const entry = lessonById(id);
  if (!entry) return null;
  const { lesson, module: mod, index } = entry;
  const Icon = KIND_ICON[lesson.kind];
  const isDone = completed.has(lesson.id);
  const isLast = index === ALL_LESSONS.length - 1;

  return (
    <article className="py-6 sm:py-8">
      {/* хлебные крошки */}
      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#5B7085]">
        <span>Модуль {mod.no}</span>
        <ChevronRight className="h-3 w-3" />
        <span className="text-[#8CA3B8]">{mod.title}</span>
        <ChevronRight className="h-3 w-3" />
        <span className="text-[#37DCF2]">{lesson.title}</span>
        <span className="ml-auto hidden items-center gap-1.5 sm:flex" title="Клавиши навигации">
          <kbd className="rounded border border-[#1C3244] bg-[#0B1626] px-1.5 py-0.5">←</kbd>
          <kbd className="rounded border border-[#1C3244] bg-[#0B1626] px-1.5 py-0.5">→</kbd>
          <span>смена урока</span>
        </span>
      </div>

      {/* заголовок урока */}
      <header className="mt-4 border-b border-[#1C3244] pb-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded border border-[#2C5D74] bg-[#0B1626]">
            <Icon className="h-4 w-4 text-[#37DCF2]" />
          </span>
          <span className="rounded border border-[#1C3244] bg-[#0B1626] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-[#8CA3B8]">
            {KIND_LABEL[lesson.kind]}
          </span>
          <span className="flex items-center gap-1.5 font-mono text-[11px] text-[#5B7085]">
            <Clock className="h-3.5 w-3.5" /> ~{lesson.minutes} мин
          </span>
          {isDone ? (
            <span className="flex items-center gap-1.5 font-mono text-[11px] text-[#34D399]">
              <CheckCircle2 className="h-3.5 w-3.5" /> пройдено
            </span>
          ) : null}
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[#E6EEF5] sm:text-3xl">{lesson.title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#8CA3B8]">{lesson.summary}</p>
      </header>

      {/* содержимое урока */}
      <div className="mt-8">
        {lesson.kind === "theory" ? <LessonBlocks blocks={lesson.blocks ?? []} /> : null}

        {lesson.kind === "problem" && lesson.problem ? (
          <ProblemLesson
            problem={lesson.problem}
            solved={isDone}
            onSolve={() => onComplete(lesson.id)}
          />
        ) : null}

        {lesson.kind === "quiz" && lesson.quiz ? (
          <QuizLesson quiz={lesson.quiz} onFinish={() => onComplete(lesson.id)} />
        ) : null}

        {lesson.kind === "reference" ? (
          <div className="space-y-8">
            {lesson.blocks ? <LessonBlocks blocks={lesson.blocks} /> : null}
            {lesson.glossary ? (
              <section>
                <h3 className="mb-4 font-mono text-xs font-semibold uppercase tracking-widest text-[#37DCF2]">Глоссарий</h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {lesson.glossary.map((g) => (
                    <div key={g.term} className="rounded-lg border border-[#1C3244] bg-[#0B1626] p-4">
                      <div className="font-mono text-sm font-semibold text-[#37DCF2]">{g.term}</div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#8CA3B8]">{g.def}</p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
            <section>
              <h3 className="mb-4 font-mono text-xs font-semibold uppercase tracking-widest text-[#37DCF2]">Источники</h3>
              <ol className="space-y-3">
                {REFERENCES.map((r) => (
                  <li key={r.id} className="rounded-lg border border-[#1C3244] bg-[#0B1626] p-4 text-sm leading-relaxed text-[#B9CBD9]">
                    <span className="mr-2 font-mono text-[#37DCF2]">{r.id}</span>
                    {r.text}
                    {r.doi ? (
                      <a
                        href={`https://doi.org/${r.doi}`}
                        target="_blank"
                        rel="noreferrer"
                        className="ml-2 font-mono text-xs text-[#37DCF2] underline decoration-[#37DCF2]/40 hover:decoration-[#37DCF2]"
                      >
                        DOI: {r.doi}
                      </a>
                    ) : null}
                    {r.url ? (
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        className="ml-2 font-mono text-xs text-[#E8A15C] underline decoration-[#E8A15C]/40 hover:decoration-[#E8A15C]"
                      >
                        [ссылка]
                      </a>
                    ) : null}
                  </li>
                ))}
              </ol>
            </section>
            <section>
              <h3 className="mb-4 font-mono text-xs font-semibold uppercase tracking-widest text-[#37DCF2]">Что дальше</h3>
              <p className="max-w-3xl text-sm leading-relaxed text-[#B9CBD9]">
                {renderInline("Пройдите итоговый квиз (модуль 10), а затем вернитесь к задачам, которые показались сложными, — прогресс сохраняется, и любой урок можно открыть заново из бокового меню.")}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button variant="outline" onClick={() => onNavigate(-1)} className="border-[#37DCF2]/50 bg-[#12354a] text-[#37DCF2] hover:bg-[#1b4867]">
                  <GraduationCap className="h-4 w-4" /> Повторить итоговый квиз
                </Button>
              </div>
            </section>
          </div>
        ) : null}
      </div>

      {/* нижняя навигация */}
      <footer className="mt-10 flex flex-col gap-3 border-t border-[#1C3244] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Button
          variant="outline"
          onClick={() => onNavigate(-1)}
          className="w-full justify-center border-[#1C3244] bg-[#0B1626] text-[#8CA3B8] hover:border-[#2C5D74] hover:text-[#E6EEF5] sm:w-auto"
        >
          <ChevronLeft className="h-4 w-4" /> Назад
        </Button>

        {lesson.kind === "theory" && !isDone ? (
          <Button
            onClick={() => onComplete(lesson.id)}
            className="w-full justify-center bg-[#12354a] text-[#37DCF2] hover:bg-[#1b4867] sm:w-auto"
          >
            <CheckCircle2 className="h-4 w-4" /> Отметить пройденным
          </Button>
        ) : lesson.kind === "reference" && !isDone ? (
          <Button
            onClick={() => onComplete(lesson.id)}
            className="w-full justify-center bg-[#12354a] text-[#37DCF2] hover:bg-[#1b4867] sm:w-auto"
          >
            <CheckCircle2 className="h-4 w-4" /> Материал изучен
          </Button>
        ) : <div className="hidden sm:block" />}

        {isLast ? (
          <Button
            onClick={() => window.scrollTo({ top: 0 })}
            className="w-full justify-center bg-[#34D399]/90 text-[#04110B] hover:bg-[#34D399] sm:w-auto"
          >
            Курс пройден! <Satellite className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            onClick={() => onNavigate(1)}
            className="w-full justify-center bg-[#12354a] text-[#37DCF2] hover:bg-[#1b4867] sm:w-auto"
          >
            Далее <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </footer>
    </article>
  );
}

/* ─────────────────── Оболочка ─────────────────── */

export default function Home() {
  const [current, setCurrent] = useState<string>("start");
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [menuOpen, setMenuOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // загрузка сохранённого прогресса и позиции после монтирования (асинхронно)
    const t = setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) setCompleted(new Set(JSON.parse(raw) as string[]));
        const savedCurrent = localStorage.getItem(STORAGE_CURRENT);
        if (savedCurrent && (savedCurrent === "start" || lessonById(savedCurrent))) {
          setCurrent(savedCurrent);
        }
      } catch { /* нет доступа — молча работаем без прогресса */ }
      setLoaded(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
      localStorage.setItem(STORAGE_CURRENT, current);
    } catch { /* приватный режим браузера */ }
  }, [completed, loaded, current]);

  const pct = Math.round((completed.size / TOTAL_LESSONS) * 100);

  const currentIndex = useMemo(
    () => ALL_LESSONS.findIndex((x) => x.lesson.id === current),
    [current],
  );

  function goTo(id: string) {
    setCurrent(id);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }

  function navigate(dir: -1 | 1) {
    if (dir === -1) {
      if (currentIndex > 0) goTo(ALL_LESSONS[currentIndex - 1].lesson.id);
      else goTo("start");
    } else if (currentIndex >= 0 && currentIndex < ALL_LESSONS.length - 1) {
      goTo(ALL_LESSONS[currentIndex + 1].lesson.id);
    }
  }

  function complete(id: string) {
    setCompleted((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }

  /* навигация с клавиатуры: ← — предыдущий урок, → — следующий */
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (menuOpen || e.ctrlKey || e.altKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      if (e.key === "ArrowLeft") {
        if (current === "start") return;
        const idx = ALL_LESSONS.findIndex((x) => x.lesson.id === current);
        setCurrent(idx > 0 ? ALL_LESSONS[idx - 1].lesson.id : "start");
      } else {
        if (current === "start") setCurrent(ALL_LESSONS[0].lesson.id);
        else {
          const idx = ALL_LESSONS.findIndex((x) => x.lesson.id === current);
          if (idx >= 0 && idx < ALL_LESSONS.length - 1) setCurrent(ALL_LESSONS[idx + 1].lesson.id);
        }
      }
      setMenuOpen(false);
      window.scrollTo({ top: 0 });
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, menuOpen]);

  const sidebar = (
    <CourseSidebar modules={COURSE_MODULES} current={current} completed={completed} onSelect={goTo} />
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#050A14] text-[#E6EEF5]">
      {/* шапка */}
      <header className="sticky top-0 z-50 border-b border-[#1C3244] bg-[#050A14]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 border-[#1C3244] bg-[#0B1626] text-[#8CA3B8] hover:border-[#2C5D74] hover:bg-[#0B1626] hover:text-[#37DCF2] lg:hidden"
                aria-label="Открыть содержание курса"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 overflow-y-auto border-[#1C3244] bg-[#050A14] p-5 dark-scrollbar">
              <SheetTitle className="mb-4 font-mono text-xs uppercase tracking-widest text-[#5B7085]">
                Содержание курса
              </SheetTitle>
              <SheetDescription className="sr-only">
                Навигация по модулям и урокам курса 'Бортовое ПО кубсатов'
              </SheetDescription>
              <button
                onClick={() => goTo("start")}
                className={`mb-4 flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left text-sm font-semibold transition-colors ${
                  current === "start" ? "bg-[#12354a] text-[#37DCF2]" : "text-[#E6EEF5] hover:bg-[#0E1F30]"
                }`}
              >
                <Rocket className="h-4 w-4" /> Обзор курса
              </button>
              {sidebar}
            </SheetContent>
          </Sheet>

          <button onClick={() => goTo("start")} className="flex min-w-0 items-center gap-3 text-left">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#2C5D74] bg-[#0B1626] font-mono text-[10px] text-[#37DCF2]">
              FSW
            </span>
            <span className="truncate font-mono text-sm font-semibold tracking-wide">
              БОРТОВОЕ ПО КУБСАТОВ
              <span className="ml-2 hidden text-[#5B7085] xl:inline">· обучающий курс</span>
            </span>
          </button>

          <div className="ml-auto flex items-center gap-4">
            <div className="hidden w-40 items-center gap-2 md:flex" title="Прогресс курса">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#0B1626]">
                <div className="h-full rounded-full bg-[#37DCF2] transition-all duration-500" style={{ width: `${pct}%` }} />
              </div>
              <span className="shrink-0 font-mono text-[11px] text-[#8CA3B8]">{completed.size}/{TOTAL_LESSONS}</span>
            </div>
          </div>
        </div>
      </header>

      {/* тело */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-8 px-4">
        <aside className="sticky top-[61px] hidden max-h-[calc(100vh-61px)] w-72 shrink-0 overflow-y-auto py-6 dark-scrollbar lg:block">
          <button
            onClick={() => goTo("start")}
            className={`mb-4 flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left text-sm font-semibold transition-colors ${
              current === "start" ? "bg-[#12354a] text-[#37DCF2]" : "text-[#E6EEF5] hover:bg-[#0E1F30]"
            }`}
          >
            <Rocket className="h-4 w-4" /> Обзор курса
          </button>
          {sidebar}
        </aside>

        <main className="min-w-0 flex-1">
          {current === "start" ? (
            <StartView onStart={goTo} completed={completed} />
          ) : (
            <LessonView id={current} completed={completed} onComplete={complete} onNavigate={navigate} />
          )}
        </main>
      </div>

      {/* подвал */}
      <footer className="mt-auto border-t border-[#1C3244] bg-[#0B1626]/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-[#8CA3B8] sm:flex-row">
          <div>© Дуплей Максим Игоревич, 2026 · ЧОУ ВО 'Академия управления и производства'</div>
          <div className="flex items-center gap-4">
            <span className="hidden font-mono text-[#5B7085] sm:inline">данные: nanosats.eu · IAC-24</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
