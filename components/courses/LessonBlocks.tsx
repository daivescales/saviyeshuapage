"use client";

import { Fragment, type ReactNode } from "react";
import type { Block, WorksheetPrompt } from "@/lib/courses/types";
import { BREAKDOWNS } from "@/lib/courses";
import { CUE_META } from "@/lib/courses/cues";
import { useStored, worksheetKey } from "@/lib/courses/progress";
import BreakdownPlayer from "./BreakdownPlayer";
import { RoseMark } from "./RoseMark";

/** Renders **bold** inside plain strings. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("**") && p.endsWith("**") ? (
          <strong key={i} className="font-semibold text-white">
            {p.slice(2, -2)}
          </strong>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

export default function LessonBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-6">
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} />
      ))}
    </div>
  );
}

function BlockView({ block: b }: { block: Block }) {
  switch (b.type) {
    case "p":
      return (
        <p className="text-[16.5px] leading-[1.75] text-[var(--savi-mute)]">
          <Rich text={b.text} />
        </p>
      );

    case "h":
      return <h2 className="pt-4 text-xl font-semibold tracking-tight text-white sm:text-2xl">{b.text}</h2>;

    case "quote":
      return (
        <figure className="relative overflow-hidden rounded-2xl border border-white/10 bg-[var(--savi-black)] px-6 py-6 sm:px-8">
          <RoseMark className="absolute -right-3 -top-2 h-28 w-auto text-[var(--savi-red)] opacity-[0.08]" />
          <blockquote className="relative text-lg font-medium leading-snug text-white sm:text-xl">
            &ldquo;{b.text}&rdquo;
          </blockquote>
          {b.by && (
            <figcaption className="relative mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--savi-red)]">
              — {b.by}
            </figcaption>
          )}
        </figure>
      );

    case "callout": {
      const tone = {
        rule: { label: "The rule", bar: "var(--savi-red)", bg: "rgba(224,38,58,.08)" },
        tip: { label: "Tip", bar: "#f4f4f5", bg: "rgba(255,255,255,.04)" },
        warning: { label: "Watch out", bar: "#f59e0b", bg: "rgba(245,158,11,.07)" },
      }[b.tone];
      return (
        <div
          className="rounded-2xl border border-white/10 px-5 py-4 sm:px-6"
          style={{ borderLeft: `3px solid ${tone.bar}`, background: tone.bg }}
        >
          <div className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: tone.bar }}>
            {tone.label}
          </div>
          <div className="mt-1 text-[17px] font-semibold text-white">{b.title}</div>
          <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--savi-mute)]">
            <Rich text={b.text} />
          </p>
        </div>
      );
    }

    case "list": {
      const Tag = b.ordered ? "ol" : "ul";
      return (
        <Tag className="space-y-2.5">
          {b.items.map((it, i) => (
            <li key={i} className="flex gap-3 text-[16px] leading-relaxed text-[var(--savi-mute)]">
              <span
                className={`mt-[3px] grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                  b.ordered ? "bg-white/10 text-white" : ""
                }`}
              >
                {b.ordered ? i + 1 : <span className="h-1.5 w-1.5 rounded-full bg-[var(--savi-red)]" />}
              </span>
              <span>
                <Rich text={it} />
              </span>
            </li>
          ))}
        </Tag>
      );
    }

    case "framework":
      return (
        <div className="rounded-2xl border border-white/10 bg-[var(--savi-panel)] p-5 sm:p-6">
          <div className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/50">{b.title}</div>
          <ol className="relative space-y-4">
            <span className="absolute bottom-4 left-[15px] top-4 w-px bg-white/10" />
            {b.steps.map((s, i) => (
              <li key={i} className="relative flex gap-4">
                <span className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 bg-[var(--savi-black)] font-mono text-xs font-semibold text-white">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="pt-1">
                  <div className="font-semibold text-white">{s.title}</div>
                  <p className="mt-0.5 text-[15px] leading-relaxed text-[var(--savi-mute)]">
                    <Rich text={s.text} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      );

    case "compare":
      return (
        <div className="grid overflow-hidden rounded-2xl border border-white/10 sm:grid-cols-2">
          {[b.left, b.right].map((side, i) => (
            <div
              key={i}
              className={i === 0 ? "bg-[rgba(14,14,16,0.6)] p-5" : "border-t border-white/10 bg-[var(--savi-panel)] p-5 sm:border-l sm:border-t-0"}
            >
              <div
                className={`mb-3 text-xs font-bold uppercase tracking-[0.18em] ${i === 0 ? "text-white/40" : "text-[var(--savi-red)]"}`}
              >
                {i === 0 ? "✕ " : "✓ "}
                {side.label}
              </div>
              <ul className="space-y-2">
                {side.items.map((it, j) => (
                  <li key={j} className={`text-[15px] leading-snug ${i === 0 ? "text-white/45" : "text-white/90"}`}>
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );

    case "assignment":
      return <Assignment id={b.id} title={b.title} steps={b.steps} note={b.note} />;

    case "worksheet":
      return <Worksheet id={b.id} title={b.title} prompts={b.prompts} />;

    case "breakdown": {
      const bd = BREAKDOWNS[b.id];
      if (!bd) return <p className="text-sm text-red-400">Missing breakdown: {b.id}</p>;
      return <BreakdownPlayer breakdown={bd} />;
    }

    case "legend":
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          {Object.entries(CUE_META).map(([k, m]) => (
            <div key={k} className="flex items-start gap-3 rounded-xl border border-white/10 bg-[var(--savi-panel)] px-4 py-3" style={{ borderLeft: `3px solid ${m.color}` }}>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: m.color }}>
                  {m.label}
                </div>
                <div className="mt-0.5 text-sm text-[var(--savi-mute)]">{m.blurb}</div>
              </div>
            </div>
          ))}
          <div className="flex items-start gap-3 rounded-xl border border-[rgba(224,38,58,0.3)] bg-[rgba(224,38,58,0.1)] px-4 py-3 sm:col-span-2">
            <span className="mt-1 h-2.5 w-2.5 rotate-45 rounded-[2px] bg-[var(--savi-red)]" />
            <div className="text-sm text-white/85">
              <strong className="text-white">Key moments</strong> show as diamonds on the timeline. Turn on
              &ldquo;Pause on key moments&rdquo; and the video stops at each one so you can guess his next move.
            </div>
          </div>
        </div>
      );

    case "brand-card":
      return <BrandCard title={b.title} fields={b.fields} />;
  }
}

// ─────────────────────────────────────────────────────────────

function Shell({ kicker, title, right, children }: { kicker: string; title: string; right?: ReactNode; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[var(--savi-panel)]">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[rgba(14,14,16,0.4)] px-5 py-4 sm:px-6">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--savi-red)]">{kicker}</div>
          <div className="mt-0.5 text-lg font-semibold text-white">{title}</div>
        </div>
        {right}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function Assignment({ id, title, steps, note }: { id: string; title: string; steps: string[]; note?: string }) {
  const [checked, setChecked] = useStored<number[]>(`savi:assign:${id}`, []);
  const count = checked.length;
  const done = count === steps.length;
  return (
    <Shell
      kicker="Your assignment"
      title={title}
      right={
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[11px] ${
            done ? "bg-[var(--savi-red)] text-white" : "bg-white/10 text-white/60"
          }`}
        >
          {done ? "Done ✓" : `${count}/${steps.length}`}
        </span>
      }
    >
      <ul className="space-y-1">
        {steps.map((s, i) => {
          const on = checked.includes(i);
          return (
            <li key={i}>
              <button
                onClick={() => setChecked((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]))}
                className="flex w-full items-start gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-white/[0.04]"
              >
                <span
                  className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition ${
                    on ? "border-[var(--savi-red)] bg-[var(--savi-red)]" : "border-white/25"
                  }`}
                >
                  {on && (
                    <svg viewBox="0 0 16 16" className="h-3 w-3 text-white" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M3 8.5 6.5 12 13 4.5" />
                    </svg>
                  )}
                </span>
                <span className={`text-[15px] leading-relaxed ${on ? "text-white/40 line-through decoration-white/20" : "text-white/85"}`}>
                  <Rich text={s} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {note && <p className="mt-4 border-t border-white/10 pt-4 text-sm font-medium text-white/70">{note}</p>}
    </Shell>
  );
}

function Worksheet({ id, title, prompts }: { id: string; title: string; prompts: WorksheetPrompt[] }) {
  return (
    <Shell
      kicker="Worksheet"
      title={title}
      right={<span className="shrink-0 text-[11px] text-white/40">Saves automatically</span>}
    >
      <div className="space-y-5">
        {prompts.map((p) => (
          <WorksheetField key={p.id} worksheetId={id} prompt={p} />
        ))}
      </div>
    </Shell>
  );
}

function WorksheetField({ worksheetId, prompt }: { worksheetId: string; prompt: WorksheetPrompt }) {
  const [value, setValue] = useStored<string>(worksheetKey(worksheetId, prompt.id), "");
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-white/85">{prompt.label}</span>
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={prompt.placeholder ?? "Write it here…"}
        rows={2}
        className="w-full resize-y rounded-xl border border-white/10 bg-[rgba(14,14,16,0.6)] px-4 py-3 text-[15px] text-white placeholder:text-white/25 outline-none transition focus:border-[rgba(224,38,58,0.6)] focus:bg-[var(--savi-black)]"
      />
    </label>
  );
}

function BrandCard({ title, fields }: { title: string; fields: { label: string; ref: string }[] }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[linear-gradient(140deg,#2b2b31_0%,#141416_70%)] p-6 shadow-[0_30px_80px_rgba(0,0,0,.4)] sm:p-8">
      <RoseMark className="absolute -bottom-6 -right-4 h-56 w-auto text-[var(--savi-red)] opacity-[0.12]" />
      <div className="relative flex items-center justify-between">
        <div className="text-[10px] font-bold uppercase tracking-[0.26em] text-[var(--savi-red)]">The Brand Blueprint</div>
        <div className="font-mono text-[10px] text-white/30">SAVI YESHUA</div>
      </div>
      <div className="relative mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{title}</div>
      <dl className="relative mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {fields.map((f) => (
          <CardField key={f.ref} label={f.label} refKey={f.ref} />
        ))}
      </dl>
    </div>
  );
}

function CardField({ label, refKey }: { label: string; refKey: string }) {
  const [ws, pr] = refKey.split(".");
  const [value] = useStored<string>(worksheetKey(ws, pr), "");
  return (
    <div className="border-t border-white/10 pt-3">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">{label}</dt>
      <dd className={`mt-1 text-[15px] leading-snug ${value ? "text-white" : "italic text-white/25"}`}>
        {value || "Fill in the worksheet earlier in the course"}
      </dd>
    </div>
  );
}
