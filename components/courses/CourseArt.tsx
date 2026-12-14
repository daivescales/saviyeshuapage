import { RoseMark } from "./RoseMark";

// Code-drawn artwork for each course card, so no image files are needed.
// To use real artwork instead, swap this for an <Image>.
export function CourseArt({ slug }: { slug: string }) {
  if (slug === "the-savi-effect") {
    return (
      <div className="relative aspect-[16/9] overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_25%_15%,#3b3b43_0%,#18181b_60%,#0c0c0e_100%)]">
        <RoseMark className="absolute -right-4 top-1/2 h-[115%] w-auto -translate-y-1/2 rotate-12 text-[var(--savi-red)] opacity-20 transition duration-700 group-hover:rotate-6 group-hover:opacity-30" />
        <div className="absolute left-4 top-4 flex gap-1">
          {["Approach", "Open", "Compliment"].map((p, i) => (
            <span
              key={p}
              className={`rounded-full px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.14em] ${
                i === 2 ? "bg-[var(--savi-red)] text-white" : "bg-white/15 text-white/70"
              }`}
            >
              {p}
            </span>
          ))}
        </div>
        <div className="absolute bottom-10 left-4 w-[62%] rounded-lg border border-white/10 border-l-[3px] border-l-[#f59e0b] bg-black/75 px-3 py-2 backdrop-blur transition duration-500 group-hover:-translate-y-1">
          <div className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#f59e0b]">What he says</div>
          <div className="mt-0.5 text-[12px] font-semibold text-white">The truth, said plainly</div>
          <div className="mt-1 border-l border-white/30 pl-2 text-[10px] italic text-white/80">
            &ldquo;I thought you looked beautiful…&rdquo;
          </div>
        </div>
        <div className="absolute inset-x-4 bottom-4 h-1 rounded-full bg-white/15">
          <div className="h-full w-[38%] rounded-full bg-[var(--savi-red)]" />
          {[8, 22, 31, 46, 63, 79].map((x, i) => (
            <span
              key={x}
              className={`absolute top-1/2 -translate-y-1/2 ${i === 2 || i === 4 ? "h-2 w-2 rotate-45 rounded-[2px] bg-[var(--savi-red)]" : "h-1.5 w-1.5 rounded-full bg-white/70"}`}
              style={{ left: `${x}%` }}
            />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="relative aspect-[16/9] overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_80%_10%,#3b3b43_0%,#18181b_60%,#0c0c0e_100%)]">
      <div className="absolute left-1/2 top-1/2 w-[70%] -translate-x-1/2 -translate-y-1/2 -rotate-3 rounded-2xl border border-white/15 bg-[linear-gradient(140deg,#2b2b31,#141416)] p-4 shadow-[0_20px_50px_rgba(0,0,0,.5)] transition duration-500 group-hover:rotate-0">
        <div className="text-[7px] font-bold uppercase tracking-[0.24em] text-[var(--savi-red)]">The Brand Blueprint</div>
        <div className="mt-1 text-[13px] font-semibold text-white">My Brand Card</div>
        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
          {["Signature", "Format", "Promise", "Product"].map((l) => (
            <div key={l} className="border-t border-white/10 pt-1">
              <div className="text-[6px] uppercase tracking-[0.18em] text-white/40">{l}</div>
              <div className="mt-1 h-1.5 w-[80%] rounded bg-white/25" />
            </div>
          ))}
        </div>
        <RoseMark className="absolute -bottom-2 right-2 h-14 w-auto text-[var(--savi-red)] opacity-30" />
      </div>
    </div>
  );
}
