import type { Breakdown, Course, Lesson, Module } from "./types";
import { confidenceCourse } from "./confidence";
import { brandCourse } from "./brand";
import flower01 from "./breakdowns/flower-01.json";

export const COURSES: Course[] = [confidenceCourse, brandCourse];

// Register every breakdown here. When you export a new one from /studio,
// save it as lib/courses/breakdowns/<id>.json and add it to this list.
export const BREAKDOWNS: Record<string, Breakdown> = {
  [flower01.id]: flower01 as Breakdown,
};

export function getCourse(slug: string) {
  return COURSES.find((c) => c.slug === slug);
}

export interface FlatLesson {
  lesson: Lesson;
  module: Module;
  /** stable id for progress tracking: "<module>/<lesson>" */
  id: string;
  index: number;
}

export function flatLessons(course: Course): FlatLesson[] {
  const out: FlatLesson[] = [];
  course.modules.forEach((module) =>
    module.lessons.forEach((lesson) =>
      out.push({ lesson, module, id: `${module.slug}/${lesson.slug}`, index: out.length }),
    ),
  );
  return out;
}

export function findLesson(course: Course, lessonSlug: string) {
  const all = flatLessons(course);
  const i = all.findIndex((l) => l.lesson.slug === lessonSlug);
  if (i === -1) return null;
  return { current: all[i], prev: all[i - 1] ?? null, next: all[i + 1] ?? null, total: all.length };
}

export function courseMinutes(course: Course) {
  return flatLessons(course).reduce((n, l) => n + l.lesson.minutes, 0);
}
