"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Breakdown, Cue, CueType, Phase } from "@/lib/courses/types";
import { BREAKDOWNS } from "@/lib/courses";
import { CUE_META, PHASES, fmtTime } from "@/lib/courses/cues";
import BreakdownPlayer, { type PlayerApi } from "./BreakdownPlayer";

const STORE = "savi:studio:v1";
const blank: Breakdown = { id: "flower-02", title: "Breakdown 02 — ", src: "/videos/flower-02.mp4", cues: [] };

export default function CueStudio() {
  const [doc, setDoc] = useState<Breakdown>(blank);
  const [localUrl, setLocalUrl] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [now, setNow] = useState(0);
  const [importText, setImportText] = useState("");
  const [copied, setCopied] = useState(false);
  const api = useRef<PlayerApi | null>(null);
  const timeRef = useRef(0);
  const loaded = useRef(false);

  // restore + autosave
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) setDoc(JSON.parse(raw));
    } catch {}
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(STORE, JSON.stringify(doc));
    } catch {}
  }, [doc]);

  // throttled clock display
  useEffect(() => {
    const id = setInterval(() => setNow(timeRef.current), 100);
    return () => clearInterval(id);
  }, []);

  const cues = useMemo(() => [...doc.cues].sort((a, b) => a.start - b.start), [doc.cues]);
  const selected = cues.find((c) => c.id === selectedId) ?? null;

  const update = (id: string, patch: Partial<Cue>) =>
    setDoc((d) => ({ ...d, cues: d.cues.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));

  const addCue = () => {
    const t = round(timeRef.current);
    const prevPhase = [...cues].reverse().find((c) => c.start <= t && c.phase)?.phase;
    const cue: Cue = {
      id: `c${Date.now().toString(36)}`,
      start: t,
      end: round(t + 4),
      type: "move",
      phase: prevPhase ?? "approach",
      title: "",
      text: "",
    };
    setDoc((d) => ({ ...d, cues: [...d.cues, cue] }));
    setSelectedId(cue.id);
    api.current?.pause();
    setTimeout(() => document.getElementById("cue-title")?.focus(), 30);
  };

  const remove = (id: string) => {
    setDoc((d) => ({ ...d, cues: d.cues.filter((c) => c.id !== id) }));
    setSelectedId(null);
  };

  // hotkeys (ignored while typing)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        addCue();
      }
      if (selectedId && e.key === "[") update(selectedId, { start: round(timeRef.current) });
      if (selectedId && e.key === "]") update(selectedId, { end: round(timeRef.current) });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, cues]);

  const exportJson = JSON.stringify({ ...doc, cues }, null, 2);

  const download = () => {
    const blob = new Blob([exportJson], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${doc.id || "breakdown"}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const problems = cues.filter((c) => !c.title.trim() || c.end <= c.start);

  return (
    <div className="mx-auto max-w-[1500px] px-4 pb-24 pt-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.26em] text-[var(--savi-red)]">Breakdown Studio</div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Time the pop-ups</h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--savi-mute)]">
            Load a clip, play it, and press <Kbd>N</Kbd> the moment Savi does something. Write the note, then use{" "}
            <Kbd>[</Kbd> and <Kbd>]</Kbd> to set the start and end to the current time. Your work saves automatically
            in this browser.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            className="rounded-lg border border-white/10 bg-[var(--savi-panel)] px-3 py-2 text-sm text-white"
            value=""
            onChange={(e) => {
              const b = BREAKDOWNS[e.target.value];
              if (b && confirm(`Load "${b.title}"? This replaces what's in the studio.`)) {
                setDoc(structuredClone(b));
                setSelectedId(null);
              }
            }}
          >
            <option value="">Open existing…</option>
            {Object.values(BREAKDOWNS).map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              if (confirm("Start a new empty breakdown?")) {
                setDoc(blank);
                setSelectedId(null);
              }
            }}
            className="rounded-lg border border-white/10 px-3 py-2 text-sm text-white/70 hover:text-white"
          >
            New
          </button>
        </div>
      </div>

      {/* meta */}
      <div className="mt-6 grid gap-3 rounded-2xl border border-white/10 bg-[var(--savi-panel)] p-4 md:grid-cols-[160px_1fr_1fr_auto]">
        <Field label="ID (file name)">
          <input className={input} value={doc.id} onChange={(e) => setDoc({ ...doc, id: slug(e.target.value) })} />
        </Field>
        <Field label="Title">
          <input className={input} value={doc.title} onChange={(e) => setDoc({ ...doc, title: e.target.value })} />
        </Field>
        <Field label="Video path on the site (public/…)">
          <input
            className={input}
            value={doc.src ?? ""}
            onChange={(e) => setDoc({ ...doc, src: e.target.value })}
            placeholder="/videos/flower-02.mp4"
          />
        </Field>
        <Field label="Preview a local file">
          <label className="flex h-[38px] cursor-pointer items-center justify-center rounded-lg bg-white px-4 text-sm font-semibold text-black hover:bg-white/90">
            {localUrl ? "Change video" : "Choose video"}
            <input
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                if (localUrl) URL.revokeObjectURL(localUrl);
                setLocalUrl(URL.createObjectURL(f));
              }}
            />
          </label>
        </Field>
      </div>

      <div className="mt-6 grid gap-6 2xl:grid-cols-[minmax(0,1fr)_440px]">
        {/* player */}
        <div>
          <BreakdownPlayer
            breakdown={doc}
            cues={cues}
            srcOverride={localUrl || doc.src || undefined}
            apiRef={api}
            onTime={(t) => (timeRef.current = t)}
            selectedId={selectedId}
            onSelectCue={setSelectedId}
          />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              onClick={addCue}
              className="rounded-full bg-[var(--savi-red)] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(224,38,58,.35)] hover:brightness-110"
            >
              + Add moment at {fmtTime(now)} <span className="ml-1 opacity-60">(N)</span>
            </button>
            <span className="font-mono text-xs text-white/40">
              {cues.length} moments · now {now.toFixed(1)}s
            </span>
            {problems.length > 0 && (
              <span className="text-xs text-amber-400">{problems.length} need a title or have end ≤ start</span>
            )}
          </div>
        </div>

        {/* editor */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-white/10 bg-[var(--savi-panel)] p-5">
            {selected ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">Edit moment</span>
                  <button onClick={() => remove(selected.id)} className="text-xs text-red-400 hover:text-red-300">
                    Delete
                  </button>
                </div>

                <Field label="Title (big text)">
                  <input
                    id="cue-title"
                    className={input}
                    value={selected.title}
                    onChange={(e) => update(selected.id, { title: e.target.value })}
                    placeholder="e.g. He stops talking"
                  />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Type">
                    <select
                      className={input}
                      value={selected.type}
                      onChange={(e) => update(selected.id, { type: e.target.value as CueType })}
                    >
                      {Object.entries(CUE_META).map(([k, m]) => (
                        <option key={k} value={k}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Phase">
                    <select
                      className={input}
                      value={selected.phase ?? ""}
                      onChange={(e) => update(selected.id, { phase: (e.target.value || undefined) as Phase | undefined })}
                    >
                      <option value="">—</option>
                      {PHASES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <Field label="Exactly what Savi says (optional)">
                  <input
                    className={input}
                    value={selected.quote ?? ""}
                    onChange={(e) => update(selected.id, { quote: e.target.value || undefined })}
                  />
                </Field>

                <Field label="Explanation (why it works)">
                  <textarea
                    className={`${input} min-h-[90px] resize-y`}
                    value={selected.text}
                    onChange={(e) => update(selected.id, { text: e.target.value })}
                  />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <TimeField
                    label="Start"
                    hotkey="["
                    value={selected.start}
                    onChange={(v) => update(selected.id, { start: v })}
                    onNow={() => update(selected.id, { start: round(timeRef.current) })}
                  />
                  <TimeField
                    label="End"
                    hotkey="]"
                    value={selected.end}
                    onChange={(v) => update(selected.id, { end: v })}
                    onNow={() => update(selected.id, { end: round(timeRef.current) })}
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-white/80">
                  <input
                    type="checkbox"
                    checked={!!selected.key}
                    onChange={(e) => update(selected.id, { key: e.target.checked || undefined })}
                    className="h-4 w-4 accent-[var(--savi-red)]"
                  />
                  Key moment (diamond marker, and the auto-pause stops here)
                </label>

                <button
                  onClick={() => api.current?.seek(Math.max(0, selected.start - 1.5))}
                  className="w-full rounded-lg border border-white/10 py-2 text-sm text-white/70 hover:text-white"
                >
                  ▸ Preview from 1.5s before
                </button>
              </div>
            ) : (
              <p className="py-10 text-center text-sm text-white/40">
                Press <Kbd>N</Kbd> while the video plays, or click a moment in the play-by-play to edit it.
              </p>
            )}
          </div>

          {/* export / import */}
          <div className="rounded-2xl border border-white/10 bg-[var(--savi-panel)] p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">Export</span>
              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    await navigator.clipboard.writeText(exportJson);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="rounded-md bg-white/10 px-3 py-1 text-xs text-white hover:bg-white/15"
                >
                  {copied ? "Copied ✓" : "Copy JSON"}
                </button>
                <button onClick={download} className="rounded-md bg-white px-3 py-1 text-xs font-semibold text-black">
                  Download .json
                </button>
              </div>
            </div>
            <p className="mb-3 text-xs leading-relaxed text-white/45">
              Save it as <code className="text-white/70">lib/courses/breakdowns/{doc.id || "id"}.json</code>, register it
              in <code className="text-white/70">lib/courses/index.ts</code>, and add a{" "}
              <code className="text-white/70">{`{ type: "breakdown", id: "${doc.id}" }`}</code> block to a lesson.
            </p>
            <details>
              <summary className="cursor-pointer text-xs text-white/50 hover:text-white/80">Import JSON instead</summary>
              <textarea
                className={`${input} mt-2 min-h-[120px] font-mono text-xs`}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="Paste breakdown JSON…"
              />
              <button
                onClick={() => {
                  try {
                    const parsed = JSON.parse(importText) as Breakdown;
                    if (!Array.isArray(parsed.cues)) throw new Error();
                    setDoc(parsed);
                    setImportText("");
                    setSelectedId(null);
                  } catch {
                    alert("That isn't valid breakdown JSON.");
                  }
                }}
                className="mt-2 rounded-md bg-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/15"
              >
                Load
              </button>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}

const input =
  "w-full rounded-lg border border-white/10 bg-[rgba(14,14,16,0.6)] px-3 py-2 text-sm text-white outline-none placeholder:text-white/25 focus:border-[rgba(224,38,58,0.6)]";

const round = (n: number) => Math.round(n * 10) / 10;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]+/g, "-");

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-medium uppercase tracking-[0.12em] text-white/45">{label}</span>
      {children}
    </label>
  );
}

function TimeField({
  label,
  hotkey,
  value,
  onChange,
  onNow,
}: {
  label: string;
  hotkey: string;
  value: number;
  onChange: (v: number) => void;
  onNow: () => void;
}) {
  return (
    <Field label={`${label} (s)`}>
      <div className="flex gap-1.5">
        <input
          type="number"
          step="0.1"
          className={input}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        />
        <button
          type="button"
          onClick={onNow}
          title={`Set to current time (${hotkey})`}
          className="shrink-0 rounded-lg bg-white/10 px-2.5 text-xs text-white hover:bg-white/15"
        >
          Now
        </button>
      </div>
    </Field>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-px font-mono text-[11px] text-white">{children}</kbd>
  );
}
