import Link from "next/link";
import { COURSES, courseMinutes, flatLessons } from "@/lib/courses";
import { ProgressBar } from "@/components/courses/CourseClient";
import { CourseArt } from "@/components/courses/CourseArt";

export default function CoursesHub() {
  return (
    <main className="mx-auto max-w-[1100px] px-4 pb-24 pt-12 sm:px-6 sm:pt-16">
      <div className="savi-rise">
        <div className="text-[11px] font-bold uppercase tracking-[0.26em] text-[var(--savi-red)]">Your library</div>
        <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Learn it the way Savi does it.
        </h1>
        <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-[var(--savi-mute)]">
          Two courses: one for the confidence to walk up to anyone, and one for building a brand people recognize
          in a second.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {COURSES.map((c, i) => (
          <Link
            key={c.slug}
            href={`/courses/${c.slug}`}
            className="savi-rise group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[var(--savi-panel)] transition hover:border-white/20"
            style={{ animationDelay: `${80 + i * 80}ms` }}
          >
            <CourseArt slug={c.slug} />
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-white/[0.07] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">
                  {c.format}
                </span>
              </div>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white">{c.title}</h2>
              <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--savi-mute)]">{c.tagline}</p>
              <div className="mt-4 flex gap-4 font-mono text-[11px] text-white/45">
                <span>{c.modules.length} modules</span>
                <span>{flatLessons(c).length} lessons</span>
                <span>~{courseMinutes(c)} min</span>
              </div>
              <div className="mt-auto pt-6">
                <ProgressBar courseSlug={c.slug} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
