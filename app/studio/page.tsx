import { notFound } from "next/navigation";
import "../courses/courses.css";
import CueStudio from "@/components/courses/CueStudio";

export const metadata = { title: "Breakdown Studio", robots: { index: false } };

// Only available in development unless NEXT_PUBLIC_ENABLE_STUDIO=true is set.
export default function StudioPage() {
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_ENABLE_STUDIO !== "true") notFound();
  return (
    <div className="savi-courses">
      <CueStudio />
    </div>
  );
}
