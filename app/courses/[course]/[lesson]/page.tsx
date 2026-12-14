import Link from "next/link";
import { notFound } from "next/navigation";
import { COURSES, findLesson, flatLessons, getCourse } from "@/lib/courses";
import { CHECKOUT_URLS, hasAccess } from "@/lib/courses/access";
import LessonBlocks from "@/components/courses/LessonBlocks";
import { CompleteBar, CourseSidebar } from "@/components/courses/CourseClient";
import { RoseMark } from "@/components/courses/RoseMark";

export function generateStaticParams() {
  return COURSES.flatMap((c) => flatLessons(c).map((l) => ({ course: c.slug, lesson: l.lesson.slug })));
}

export function generateMetadata({ params }: { params: { course: string; lesson: string } }) {
  const c = getCourse(params.course);
  const f = c && findLesson(c, params.lesson);
  return { title: f ? `${f.current.lesson.title} — ${c!.title}` : "Lesson" };
}

export default async function LessonPage({ params }: { params: { course: string; lesson: string } }) {
  const course = getCourse(params.course);
  if (!course) notFound();
  const found = findLesson(course, params.lesson);
  if (!found) notFound();

  const { current, prev, next, total } = found;
  const { lesson, module } = current;
  const wide = lesson.layout === "wide";
  const href = (slug: string) => `/courses/${course.slug}/${slug}`;

  if (!(await hasAccess(course.slug))) {
    return <Locked courseTitle={course.title} checkout={CHECKOUT_URLS[course.slug]} />;
  }

  return (
    <div className="mx-auto flex max-w-[1400px] gap-10 px-4 sm:px-6">
      {/* sidebar (hidden on wide lessons until very large screens) */}
      <aside
        className={`sticky top-14 hidden h-[calc(100vh-3.5rem)] w-[272px] shrink-0 border-r border-white/[0.07] py-8 pr-6 ${
          wide ? "2xl:block" : "lg:block"
        }`}
      >
        <CourseSidebar courseSlug={course.slug} currentSlug={lesson.slug} />
      </aside>

      <main className={`savi-rise min-w-0 flex-1 pb-24 pt-8 sm:pt-12 ${wide ? "" : "max-w-[760px]"}`}>
        <div className={`flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] ${wide ? "" : ""}`}>
          <Link href={`/courses/${course.slug}`} className="text-white/40 transition hover:text-white">
            {course.title}
          </Link>
          <span className="text-white/20">/</span>
          <span className="text-[var(--savi-red)]">{module.title}</span>
        </div>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-[42px] sm:leading-[1.1]">
          {lesson.title}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-white/45">
          <span>
            Lesson {current.index + 1} of {total}
          </span>
          <span>{lesson.minutes} min</span>
        </div>
        <p className="mt-4 max-w-[640px] text-[17px] leading-relaxed text-white/75">{lesson.summary}</p>

        <div className="my-8 h-px bg-gradient-to-r from-[rgba(224,38,58,0.6)] via-white/10 to-transparent" />

        <LessonBlocks blocks={lesson.blocks} />

        <CompleteBar
          courseSlug={course.slug}
          lessonId={current.id}
          prevHref={prev ? href(prev.lesson.slug) : null}
          nextHref={next ? href(next.lesson.slug) : null}
          nextTitle={next?.lesson.title ?? null}
        />
      </main>
    </div>
  );
}

function Locked({ courseTitle, checkout }: { courseTitle: string; checkout?: string }) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-6 text-center">
      <RoseMark className="h-16 w-auto text-[var(--savi-red)]" />
      <h1 className="mt-6 text-2xl font-semibold text-white">{courseTitle} is locked</h1>
      <p className="mt-2 text-[15px] text-[var(--savi-mute)]">Get access to unlock every lesson and breakdown.</p>
      {checkout && (
        <a href={checkout} className="mt-6 rounded-full bg-[var(--savi-red)] px-6 py-2.5 text-sm font-semibold text-white">
          Get access
        </a>
      )}
    </main>
  );
}
