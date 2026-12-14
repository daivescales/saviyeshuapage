import Link from "next/link";
import { notFound } from "next/navigation";
import { COURSES, courseMinutes, flatLessons, getCourse } from "@/lib/courses";
import { ContinueButton, LessonCheck, ProgressBar } from "@/components/courses/CourseClient";
import { CourseArt } from "@/components/courses/CourseArt";

export function generateStaticParams() {
  return COURSES.map((c) => ({ course: c.slug }));
}

export function generateMetadata({ params }: { params: { course: string } }) {
  const c = getCourse(params.course);
  return { title: c ? `${c.title} — Savi Yeshua` : "Course" };
}

export default function CoursePage({ params }: { params: { course: string } }) {
  const course = getCourse(params.course);
  if (!course) notFound();
  const lessonCount = flatLessons(course).length;

  return (
    <main className="mx-auto max-w-[1100px] px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
      {/* hero */}
      <section className="savi-rise grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.26em] text-[var(--savi-red)]">{course.format}</div>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">{course.title}</h1>
          <p className="mt-3 text-lg text-white/80">{course.tagline}</p>
          <p className="mt-4 text-[15.5px] leading-relaxed text-[var(--savi-mute)]">{course.description}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {[`${course.modules.length} modules`, `${lessonCount} lessons`, `~${courseMinutes(course)} min`].map((s) => (
              <span key={s} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-white/60">
                {s}
              </span>
            ))}
          </div>
          <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-center">
            <ContinueButton courseSlug={course.slug} />
            <div className="sm:w-56">
              <ProgressBar courseSlug={course.slug} />
            </div>
          </div>
        </div>
        <div className="overflow-hidden rounded-3xl border border-white/10">
          <CourseArt slug={course.slug} />
        </div>
      </section>

      {/* modules */}
      <section className="mt-16 space-y-5">
        {course.modules.map((m, mi) => (
          <div
            key={m.slug}
            className="savi-rise overflow-hidden rounded-3xl border border-white/10 bg-[var(--savi-panel)]"
            style={{ animationDelay: `${100 + mi * 60}ms` }}
          >
            <div className="flex gap-5 border-b border-white/10 p-5 sm:p-6">
              <span className="font-mono text-3xl font-light text-white/20 sm:text-4xl">{String(mi + 1).padStart(2, "0")}</span>
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-white">{m.title}</h2>
                <p className="mt-1 text-[14.5px] leading-relaxed text-[var(--savi-mute)]">{m.description}</p>
              </div>
            </div>
            <ul>
              {m.lessons.map((l) => (
                <li key={l.slug} className="border-b border-white/[0.06] last:border-0">
                  <Link
                    href={`/courses/${course.slug}/${l.slug}`}
                    className="group flex items-center gap-4 px-5 py-4 transition hover:bg-white/[0.03] sm:px-6"
                  >
                    <LessonCheck courseSlug={course.slug} lessonId={`${m.slug}/${l.slug}`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-white">{l.title}</span>
                        {l.layout === "wide" && (
                          <span className="rounded-full bg-[rgba(224,38,58,0.15)] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--savi-red)]">
                            Video breakdown
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-sm text-white/45">{l.summary}</p>
                    </div>
                    <span className="hidden font-mono text-[11px] text-white/35 sm:block">{l.minutes} min</span>
                    <span className="text-white/30 transition group-hover:translate-x-0.5 group-hover:text-white">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </main>
  );
}
