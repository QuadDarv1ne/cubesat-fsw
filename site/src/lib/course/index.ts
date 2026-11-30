import type { CourseModule, Lesson } from "./types";
import { MODULE_1 } from "./m01-intro";
import { MODULE_2 } from "./m02-arch";
import { MODULE_3 } from "./m03-rtos";
import { MODULE_4 } from "./m04-csp";
import { MODULE_5 } from "./m05-cfs";
import { MODULE_6 } from "./m06-fprime";
import { MODULE_7 } from "./m07-practice";
import { MODULE_8 } from "./m08-telemetry";
import { MODULE_9 } from "./m09-testing";
import { MODULE_10 } from "./m10-final";

export const COURSE_MODULES: CourseModule[] = [
  MODULE_1, MODULE_2, MODULE_3, MODULE_4, MODULE_5,
  MODULE_6, MODULE_7, MODULE_8, MODULE_9, MODULE_10,
];

export const ALL_LESSONS: { lesson: Lesson; module: CourseModule; index: number }[] =
  COURSE_MODULES.flatMap((module) =>
    module.lessons.map((lesson) => ({ lesson, module, index: 0 })),
  ).map((item, i) => ({ ...item, index: i }));

export const TOTAL_LESSONS = ALL_LESSONS.length;

export function lessonById(id: string) {
  return ALL_LESSONS.find((x) => x.lesson.id === id);
}

export const COURSE_TOTAL_MINUTES = ALL_LESSONS.reduce((a, x) => a + x.lesson.minutes, 0);

export * from "./types";
