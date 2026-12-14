"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { getCourse, flatLessons } from "@/lib/courses";
import { useProgress } from "@/lib/courses/progress";

function useCourseProgress(courseSlug: string) {
  const course = getCourse(courseSlug)!;
  const all = flatLessons(course);
  const { done, isDone, setComplete, ready } = useProgress(courseSlug);
  const count = all.filter((l) => done.includes(l.id)).length;
  const pct = all.length ? Math.round((count / all.length) * 100) : 0;
  const nextUp = all.find((l) => !done.includes(l.id)) ?? all[0];
  return { course, all, count, pct, nextUp, isDone, setComplete, ready };
}

export function ProgressBar({ courseSlug, compact }: { courseSlug: string; compact?: boolean }) {
  const { pct, count, all } = useCourseProgress(courseSlug);
  return (
    <div className={compact ? "" : "w-full"}>
      <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium">
        <span className="uppercase tracking-[0.16em] text-white/45">Progress</span>
        <span className="font-mono text-white/60">
          {count}/{all.length} · {pct}%
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-[var(--savi-red)] transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function ContinueButton({ courseSlug }: { courseSlug: string }) {
  const { nextUp, count, pct } = useCourseProgress(courseSlug);
  const label = pct === 100 ? "Rewatch from the start" : count === 0 ? "Start the course" : "Continue";
  return (
    <Link
      href={`/courses/${courseSlug}/${nextUp.lesson.slug}`}
      className="group inline-flex items-center gap-3 rounded-full bg-[var(--savi-red)] py-2 pl-5 pr-2 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(224,38,58,.35)] transition hover:brightness-110"
    >
      {label}
      <span className="grid h-8 w-8 place-items-center rounded-full bg-black/25 transition group-hover:translate-x-0.5">→</span>
    </Link>
  );
}

export function LessonCheck({ courseSlug, lessonId }: { courseSlug: string; lessonId: string }) {
  const { isDone } = useProgress(courseSlug);
  const on = isDone(lessonId);
  return (
    <span
      className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[11px] transition ${
        on ? "border-[var(--savi-red)] bg-[var(--savi-red)] text-white" : "border-white/20 text-transparent"
      }`}
    >
      ✓
    </span>
  );
}

export function CourseSidebar({ courseSlug, currentSlug }: { courseSlug: string; currentSlug: string }) {
  const { course, isDone } = useCourseProgress(courseSlug);
  return (
    <nav className="flex h-full flex-col">
      <Link href={`/courses/${course.slug}`} className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--savi-red)] hover:underline">
        ← {course.title}
      </Link>
      <div className="mt-4">
        <ProgressBar courseSlug={courseSlug} />
      </div>
      <div className="mt-6 space-y-6 overflow-y-auto pb-6 pr-1">
        {course.modules.map((m, mi) => (
          <div key={m.slug}>
            <div className="mb-2 flex items-baseline gap-2">
              <span className="font-mono text-[10px] text-white/30">{String(mi + 1).padStart(2, "0")}</span>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-white/60">{m.title}</span>
            </div>
            <ul className="space-y-0.5">
              {m.lessons.map((l) => {
                const id = `${m.slug}/${l.slug}`;
                const current = l.slug === currentSlug;
                const done = isDone(id);
                return (
                  <li key={l.slug}>
                    <Link
                      href={`/courses/${course.slug}/${l.slug}`}
                      className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] leading-snug transition ${
                        current ? "bg-white/[0.08] text-white" : "text-white/60 hover:bg-white/[0.04] hover:text-white/90"
                      }`}
                    >
                      <span
                        className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border text-[8px] ${
                          done
                            ? "border-[var(--savi-red)] bg-[var(--savi-red)] text-white"
                            : current
                              ? "border-white/70"
                              : "border-white/20"
                        }`}
                      >
                        {done ? "✓" : current ? <span className="h-1.5 w-1.5 rounded-full bg-white" /> : null}
                      </span>
                      <span className="flex-1">{l.title}</span>
                      {l.layout === "wide" && <span className="text-[9px] font-bold uppercase text-[var(--savi-red)]">Video</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}

export function CompleteBar({
  courseSlug,
  lessonId,
  prevHref,
  nextHref,
  nextTitle,
}: {
  courseSlug: string;
  lessonId: string;
  prevHref: string | null;
  nextHref: string | null;
  nextTitle: string | null;
}) {
  const router = useRouter();
  const { isDone, setComplete } = useProgress(courseSlug);
  const done = isDone(lessonId);
  return (
    <div className="mt-14 flex flex-col gap-4 rounded-2xl border border-white/10 bg-[var(--savi-panel)] p-4 sm:flex-row sm:items-center sm:p-5">
      <button
        onClick={() => setComplete(lessonId, !done)}
        className={`flex items-center gap-2.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
          done ? "border-[rgba(224,38,58,0.5)] bg-[rgba(224,38,58,0.15)] text-white" : "border-white/15 text-white/70 hover:text-white"
        }`}
      >
        <span className={`grid h-4 w-4 place-items-center rounded-full text-[9px] ${done ? "bg-[var(--savi-red)] text-white" : "border border-white/30"}`}>
          {done ? "✓" : ""}
        </span>
        {done ? "Completed" : "Mark as complete"}
      </button>
      <div className="flex items-center gap-2 sm:ml-auto">
        {prevHref && (
          <Link href={prevHref} className="rounded-full px-4 py-2 text-sm text-white/60 transition hover:text-white">
            ← Previous
          </Link>
        )}
        {nextHref ? (
          <button
            onClick={() => {
              setComplete(lessonId, true);
              router.push(nextHref);
            }}
            className="group flex items-center gap-3 rounded-full bg-white py-2 pl-5 pr-2 text-sm font-semibold text-black transition hover:bg-white/90"
          >
            <span className="max-w-[220px] truncate">Next: {nextTitle}</span>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-black text-white transition group-hover:translate-x-0.5">→</span>
          </button>
        ) : (
          <button
            onClick={() => {
              setComplete(lessonId, true);
              router.push(`/courses/${courseSlug}`);
            }}
            className="rounded-full bg-[var(--savi-red)] px-5 py-2 text-sm font-semibold text-white transition hover:brightness-110"
          >
            Finish course ✓
          </button>
        )}
      </div>
    </div>
  );
}
