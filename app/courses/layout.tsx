import Link from "next/link";
import "./courses.css";
import { RoseMark } from "@/components/courses/RoseMark";

export const metadata = {
  title: "Courses — Savi Yeshua",
};

export default function CoursesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="savi-courses">
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[rgba(31,31,35,0.85)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <RoseMark className="h-6 w-auto text-[var(--savi-red)]" />
            <span className="text-sm font-semibold tracking-tight text-white">Savi Yeshua</span>
          </Link>
          <span className="text-white/20">/</span>
          <Link href="/courses" className="text-sm text-white/60 transition hover:text-white">
            Courses
          </Link>
        </div>
      </header>
      {children}
    </div>
  );
}
