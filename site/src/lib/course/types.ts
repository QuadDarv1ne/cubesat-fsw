// Типы учебного курса 'Бортовое ПО кубсатов'

export type Block =
  | { kind: "p"; text: string }
  | { kind: "h"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "numlist"; items: string[] }
  | { kind: "code"; caption: string; code: string; lang?: string }
  | { kind: "callout"; tone: "info" | "warn" | "key"; title: string; text: string }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "stats" }
  | { kind: "launch-chart" }
  | { kind: "arch" }
  | { kind: "subsystems" }
  | { kind: "radar" }
  | { kind: "platforms" }
  | { kind: "fsm-lab" }
  | { kind: "crc-lab" }
  | { kind: "beacon-lab" }
  | { kind: "csp-lab" };

export interface ProblemStep {
  title: string;
  text: string;
  code?: { caption: string; code: string; lang?: string };
}

export interface Problem {
  topic: string;
  difficulty: 1 | 2 | 3;
  statement: Block[];
  hints: string[];
  steps: ProblemStep[];
  answer: string;
  pitfalls: string[];
}

export interface QuizQuestion {
  q: string;
  options: string[];
  correct: number;
  explain: string;
}

export type LessonKind = "theory" | "problem" | "quiz" | "reference";

export interface Lesson {
  id: string;
  title: string;
  kind: LessonKind;
  minutes: number;
  summary: string;
  blocks?: Block[];
  problem?: Problem;
  quiz?: QuizQuestion[];
  glossary?: { term: string; def: string }[];
}

export interface CourseModule {
  id: string;
  no: number;
  title: string;
  summary: string;
  lessons: Lesson[];
}
