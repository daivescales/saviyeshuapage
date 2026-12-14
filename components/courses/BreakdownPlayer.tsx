"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import type { Breakdown, Cue } from "@/lib/courses/types";
import { CUE_META, PHASES, fmtTime } from "@/lib/courses/cues";
import { RoseMark } from "./RoseMark";

export interface PlayerApi {
  seek: (t: number) => void;
  pause: () => void;
  play: () => void;
  getTime: () => number;
}

interface Props {
  breakdown: Breakdown;
  /** Override cues (used by the Studio for live preview). */
  cues?: Cue[];
  /** Override video src (Studio uses a local file). */
  srcOverride?: string;
  onTime?: (t: number) => void;
  onSelectCue?: (id: string) => void;
  selectedId?: string | null;
  apiRef?: MutableRefObject<PlayerApi | null>;
  hideList?: boolean;
}

const RATES = [0.5, 0.75, 1, 1.25, 1.5];

export default function BreakdownPlayer({
  breakdown,
  cues: cuesOverride,
  srcOverride,
  onTime,
  onSelectCue,
  selectedId,
  apiRef,
  hideList,
}: Props) {
  const cues = useMemo(
    () => [...(cuesOverride ?? breakdown.cues)].sort((a, b) => a.start - b.start),
    [cuesOverride, breakdown.cues],
  );
  const src = srcOverride ?? breakdown.src ?? "";
  const virtual = !src;

  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const demoDuration = breakdown.duration ?? Math.max(20, ...cues.map((c) => c.end + 3));
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(virtual ? demoDuration : 0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [showCues, setShowCues] = useState(true);
  const [autoPause, setAutoPause] = useState(false);
  const [keyHit, setKeyHit] = useState<string | null>(null);
  const [hoverX, setHoverX] = useState<number | null>(null);
  const [started, setStarted] = useState(false);

  // refs so the animation loop never reads stale state
  const vt = useRef(0);
  const prevT = useRef(0);
  const rateRef = useRef(rate);
  const autoRef = useRef(autoPause);
  const cuesRef = useRef(cues);
  const onTimeRef = useRef(onTime);
  rateRef.current = rate;
  autoRef.current = autoPause;
  cuesRef.current = cues;
  onTimeRef.current = onTime;

  useEffect(() => {
    if (virtual) setDuration(demoDuration);
  }, [virtual, demoDuration]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = rate;
  }, [rate, src]);

  // reset when source changes
  useEffect(() => {
    vt.current = 0;
    prevT.current = 0;
    setTime(0);
    setPlaying(false);
    setStarted(false);
  }, [src]);

  const getTime = useCallback(() => (virtual ? vt.current : videoRef.current?.currentTime ?? 0), [virtual]);

  const pause = useCallback(() => {
    if (virtual) setPlaying(false);
    else videoRef.current?.pause();
  }, [virtual]);

  const seek = useCallback(
    (t: number) => {
      const d = virtual ? demoDuration : videoRef.current?.duration || duration || 0;
      const clamped = Math.max(0, Math.min(t, d || t));
      if (virtual) vt.current = clamped;
      else if (videoRef.current) videoRef.current.currentTime = clamped;
      prevT.current = clamped;
      setTime(clamped);
      setKeyHit(null);
      onTimeRef.current?.(clamped);
    },
    [virtual, demoDuration, duration],
  );

  const play = useCallback(() => {
    setKeyHit(null);
    setStarted(true);
    const d = virtual ? demoDuration : videoRef.current?.duration ?? 0;
    if (d && getTime() >= d - 0.05) seek(0);
    if (virtual) setPlaying(true);
    else videoRef.current?.play().catch(() => {});
  }, [virtual, demoDuration, getTime, seek]);

  const toggle = useCallback(() => (playing ? pause() : play()), [playing, pause, play]);

  useEffect(() => {
    if (apiRef) apiRef.current = { seek, pause, play, getTime };
  }, [apiRef, seek, pause, play, getTime]);

  // ── the clock ───────────────────────────────────────────────
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      let t: number;
      if (virtual) {
        t = Math.min(vt.current + dt * rateRef.current, demoDuration);
        vt.current = t;
      } else {
        t = videoRef.current?.currentTime ?? 0;
      }

      // pause on key moments
      if (autoRef.current) {
        const hit = cuesRef.current.find((c) => c.key && c.start > prevT.current && c.start <= t);
        if (hit) {
          if (virtual) {
            vt.current = hit.start;
            setPlaying(false);
          } else if (videoRef.current) {
            videoRef.current.pause();
            videoRef.current.currentTime = hit.start;
          }
          prevT.current = hit.start;
          setTime(hit.start);
          setKeyHit(hit.id);
          onTimeRef.current?.(hit.start);
          return;
        }
      }

      prevT.current = t;
      setTime(t);
      onTimeRef.current?.(t);
      if (virtual && t >= demoDuration) {
        setPlaying(false);
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, virtual, demoDuration]);

  // ── derived ─────────────────────────────────────────────────
  const active = cues.filter((c) => c.start <= time && time < c.end).slice(-2);
  const activeIds = new Set(active.map((c) => c.id));
  const phaseNow = [...cues].reverse().find((c) => c.phase && c.start <= time)?.phase;
  const phaseIndex = phaseNow ? PHASES.findIndex((p) => p.id === phaseNow) : -1;
  const pct = duration ? (time / duration) * 100 : 0;
  const keyCue = keyHit ? cues.find((c) => c.id === keyHit) : null;

  // keep the play-by-play list scrolled to the active cue (without moving the page)
  const focusId = selectedId ?? active[active.length - 1]?.id;
  useEffect(() => {
    const box = listRef.current;
    if (!box || !focusId) return;
    const el = box.querySelector<HTMLElement>(`[data-cue="${focusId}"]`);
    if (el) box.scrollTo({ top: el.offsetTop - box.clientHeight / 3, behavior: "smooth" });
  }, [focusId]);

  // ── input ───────────────────────────────────────────────────
  const fromPointer = (clientX: number) => {
    const r = timelineRef.current?.getBoundingClientRect();
    if (!r || !duration) return 0;
    return Math.max(0, Math.min(1, (clientX - r.left) / r.width)) * duration;
  };

  const onScrubDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    seek(fromPointer(e.clientX));
  };
  const onScrubMove = (e: React.PointerEvent) => {
    const r = timelineRef.current?.getBoundingClientRect();
    if (r) setHoverX(e.clientX - r.left);
    if (e.buttons === 1) seek(fromPointer(e.clientX));
  };

  const fullscreen = () => {
    const el = wrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen?.();
    else el.requestFullscreen?.().catch(() => {});
  };

  const onKey = (e: React.KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    switch (e.key) {
      case " ":
        e.preventDefault();
        toggle();
        break;
      case "ArrowLeft":
        e.preventDefault();
        seek(getTime() - 5);
        break;
      case "ArrowRight":
        e.preventDefault();
        seek(getTime() + 5);
        break;
      case "a":
      case "A":
        setShowCues((v) => !v);
        break;
      case "k":
      case "K":
        setAutoPause((v) => !v);
        break;
      case "f":
      case "F":
        fullscreen();
        break;
    }
  };

  const hoverTime = hoverX !== null && timelineRef.current && duration
    ? (hoverX / timelineRef.current.clientWidth) * duration
    : null;
  const hoverCue = hoverTime !== null ? cues.find((c) => Math.abs(c.start - hoverTime) < duration * 0.015) : null;

  return (
    <div className={`grid gap-4 ${hideList ? "" : "xl:grid-cols-[minmax(0,1fr)_340px]"}`}>
      {/* ═════════════ PLAYER ═════════════ */}
      <div className="min-w-0">
      <div
        ref={wrapRef}
        tabIndex={0}
        onKeyDown={onKey}
        className="savi-player group relative aspect-video w-full select-none overflow-hidden rounded-2xl border border-white/10 bg-black outline-none focus-visible:ring-2 focus-visible:ring-[rgba(224,38,58,0.6)]"
      >
        {virtual ? (
          <DemoStage time={time} playing={playing} />
        ) : (
          // eslint-disable-next-line jsx-a11y/media-has-caption
          <video
            ref={videoRef}
            src={src}
            poster={breakdown.poster || undefined}
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full object-contain"
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onClick={toggle}
          />
        )}

        {/* top: phase tracker */}
        <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/70 via-black/25 to-transparent px-3 pb-10 pt-3 sm:px-5 sm:pt-4">
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1 sm:flex">
              {PHASES.map((p, i) => (
                <div key={p.id} className="flex items-center gap-1">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] transition-all duration-300 ${
                      i === phaseIndex
                        ? "bg-[var(--savi-red)] text-white shadow-[0_0_24px_rgba(224,38,58,.55)]"
                        : i < phaseIndex
                          ? "bg-white/15 text-white/80"
                          : "bg-black/30 text-white/35"
                    }`}
                  >
                    {p.label}
                  </span>
                  {i < PHASES.length - 1 && (
                    <span className={`h-px w-3 ${i < phaseIndex ? "bg-white/50" : "bg-white/15"}`} />
                  )}
                </div>
              ))}
            </div>
            {phaseIndex >= 0 && (
              <span className="rounded-full bg-[var(--savi-red)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white sm:hidden">
                {PHASES[phaseIndex].label}
              </span>
            )}
            <span className="ml-auto hidden rounded-md bg-black/40 px-2 py-1 font-mono text-[10px] text-white/60 sm:inline">
              {breakdown.title}
            </span>
          </div>
        </div>

        {/* key moment banner */}
        {keyCue && (
          <div className="savi-key-flash absolute inset-x-0 top-1/2 z-20 -translate-y-1/2 px-4 text-center">
            <div className="mx-auto inline-flex flex-col items-center gap-2 rounded-2xl border border-[rgba(224,38,58,0.4)] bg-black/80 px-6 py-4 backdrop-blur-md">
              <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--savi-red)]">
                Key moment
              </span>
              <span className="text-base font-semibold text-white sm:text-lg">What does he do next?</span>
              <button
                onClick={play}
                className="pointer-events-auto mt-1 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black transition hover:bg-white/85"
              >
                Reveal ▸
              </button>
            </div>
          </div>
        )}

        {/* big play button before first play */}
        {!started && !playing && !keyCue && time === 0 && (
          <button
            onClick={play}
            aria-label="Play breakdown"
            className="absolute left-1/2 top-1/2 z-30 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[var(--savi-red)] text-white shadow-[0_10px_40px_rgba(224,38,58,.5)] transition hover:scale-105 sm:h-20 sm:w-20"
          >
            <PlayIcon className="ml-1 h-7 w-7 sm:h-8 sm:w-8" />
          </button>
        )}

        {/* ═══ pop-ups ═══ */}
        {showCues && !keyCue && (
          <div className="savi-overlay pointer-events-none absolute bottom-[68px] left-3 z-10 hidden w-[min(88%,430px)] sm:flex flex-col gap-2 sm:bottom-[84px] sm:left-5">
            {active.map((c) => (
              <CueCard key={c.id} cue={c} time={time} />
            ))}
          </div>
        )}

        {/* ═══ controls ═══ */}
        <div
          className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pb-2.5 pt-8 transition-opacity duration-300 sm:px-5 sm:pb-3.5 ${
            playing ? "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100" : "opacity-100"
          }`}
        >
          {/* timeline */}
          <div
            ref={timelineRef}
            onPointerDown={onScrubDown}
            onPointerMove={onScrubMove}
            onPointerLeave={() => setHoverX(null)}
            className="relative mb-2.5 h-5 cursor-pointer touch-none"
          >
            <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/15 transition-all group-hover:h-1.5">
              <div className="h-full rounded-full bg-[var(--savi-red)]" style={{ width: `${pct}%` }} />
            </div>
            {duration > 0 &&
              cues.map((c) => (
                <span
                  key={c.id}
                  className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-black/60 ${
                    c.key ? "h-3 w-3 rotate-45 rounded-[3px]" : "h-2 w-2"
                  }`}
                  style={{ left: `${(c.start / duration) * 100}%`, background: CUE_META[c.type].color }}
                />
              ))}
            <span
              className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow"
              style={{ left: `${pct}%` }}
            />
            {hoverTime !== null && (
              <span
                className="pointer-events-none absolute bottom-6 -translate-x-1/2 whitespace-nowrap rounded-md bg-black/90 px-2 py-1 text-[11px] text-white"
                style={{ left: hoverX ?? 0 }}
              >
                <span className="font-mono text-white/60">{fmtTime(hoverTime)}</span>
                {hoverCue && <span className="ml-2 font-medium">{hoverCue.title}</span>}
              </span>
            )}
          </div>

          {/* buttons */}
          <div className="flex items-center gap-1 text-white sm:gap-2">
            <CtrlBtn label={playing ? "Pause" : "Play"} onClick={toggle}>
              {playing ? <PauseIcon className="h-5 w-5" /> : <PlayIcon className="h-5 w-5" />}
            </CtrlBtn>
            <CtrlBtn label="Back 5s" onClick={() => seek(getTime() - 5)}>
              <SkipIcon className="h-[18px] w-[18px]" />
            </CtrlBtn>
            <CtrlBtn label="Forward 5s" onClick={() => seek(getTime() + 5)}>
              <SkipIcon className="h-[18px] w-[18px] -scale-x-100" />
            </CtrlBtn>
            <span className="ml-1 font-mono text-[11px] text-white/70 sm:text-xs">
              {fmtTime(time)} <span className="text-white/35">/ {fmtTime(duration)}</span>
            </span>

            <div className="ml-auto flex items-center gap-1 sm:gap-2">
              <Toggle on={showCues} onClick={() => setShowCues((v) => !v)} label="Pop-ups" short="Pop" />
              <Toggle on={autoPause} onClick={() => setAutoPause((v) => !v)} label="Pause on key moments" short="Key" />
              <button
                onClick={() => setRate(RATES[(RATES.indexOf(rate) + 1) % RATES.length])}
                className="rounded-md px-2 py-1 font-mono text-[11px] text-white/80 transition hover:bg-white/10 sm:text-xs"
                aria-label="Playback speed"
              >
                {rate}×
              </button>
              <CtrlBtn label="Fullscreen" onClick={fullscreen}>
                <FullIcon className="h-[18px] w-[18px]" />
              </CtrlBtn>
            </div>
          </div>
        </div>
      </div>

      {/* phones: pop-ups sit under the video so they never cover it */}
      {showCues && (
        <div className="mt-2 min-h-[104px] space-y-2 sm:hidden">
          {active.slice(-1).map((c) => (
            <CueCard key={c.id} cue={c} time={time} full />
          ))}
          {active.length === 0 && (
            <div className="grid h-[104px] place-items-center rounded-xl border border-dashed border-white/10 text-xs text-white/30">
              {started ? "Watching for the next move…" : "Pop-ups show up here"}
            </div>
          )}
        </div>
      )}
      </div>

      {/* ═════════════ PLAY-BY-PLAY ═════════════ */}
      {!hideList && (
        <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[var(--savi-panel)]">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">Play-by-play</span>
            <span className="font-mono text-[11px] text-white/40">{cues.length} moments</span>
          </div>
          <div ref={listRef} className="relative max-h-[340px] overflow-y-auto p-2 xl:max-h-none xl:flex-1">
            <div className="xl:absolute xl:inset-2">
              {cues.map((c) => {
                const isActive = activeIds.has(c.id);
                const isPast = c.end <= time;
                const isSel = selectedId === c.id;
                return (
                  <button
                    key={c.id}
                    data-cue={c.id}
                    onClick={() => {
                      seek(Math.max(0, c.start - 0.25));
                      onSelectCue?.(c.id);
                    }}
                    className={`mb-1 flex w-full items-start gap-3 rounded-xl border-l-2 px-3 py-2.5 text-left transition ${
                      isActive
                        ? "border-[var(--savi-red)] bg-white/[0.07]"
                        : isSel
                          ? "border-white/60 bg-white/[0.05]"
                          : "border-transparent hover:bg-white/[0.04]"
                    } ${isPast && !isActive ? "opacity-55" : ""}`}
                  >
                    <span className="mt-0.5 w-9 shrink-0 font-mono text-[11px] text-white/45">{fmtTime(c.start)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: CUE_META[c.type].color }} />
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45">
                          {CUE_META[c.type].label}
                        </span>
                        {c.key && <span className="text-[10px] font-bold text-[var(--savi-red)]">◆ KEY</span>}
                      </span>
                      <span className="mt-0.5 block truncate text-[13px] font-medium text-white/90">{c.title}</span>
                    </span>
                  </button>
                );
              })}
              {cues.length === 0 && (
                <p className="px-3 py-6 text-center text-sm text-white/40">No moments yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────

function CueCard({ cue, time, full }: { cue: Cue; time: number; full?: boolean }) {
  const meta = CUE_META[cue.type];
  const p = Math.max(0, Math.min(1, (time - cue.start) / Math.max(0.01, cue.end - cue.start)));
  return (
    <div
      className="savi-cue-in relative overflow-hidden rounded-xl border border-white/10 bg-[rgba(12,12,14,.8)] shadow-[0_12px_40px_rgba(0,0,0,.45)] backdrop-blur-md"
      style={{ borderLeft: `3px solid ${meta.color}` }}
    >
      <div className="px-3.5 py-2.5 sm:px-4 sm:py-3">
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] sm:text-[10px]" style={{ color: meta.color }}>
            {meta.label}
          </span>
          {cue.key && (
            <span className="rounded-full bg-[var(--savi-red)] px-1.5 py-px text-[8px] font-bold uppercase tracking-[0.14em] text-white sm:text-[9px]">
              Key
            </span>
          )}
        </div>
        <div className="mt-0.5 text-[14px] font-semibold leading-snug text-white sm:text-[17px]">{cue.title}</div>
        {cue.quote && (
          <div className="mt-1.5 border-l-2 border-white/25 pl-2.5 text-[12px] italic leading-snug text-white/90 sm:text-[14px]">
            &ldquo;{cue.quote}&rdquo;
          </div>
        )}
        <p className={`mt-1.5 text-[13px] leading-relaxed text-white/70 ${full ? "" : "hidden sm:block"}`}>{cue.text}</p>
      </div>
      <div className="h-[2px] bg-white/10">
        <div className="h-full" style={{ width: `${p * 100}%`, background: meta.color }} />
      </div>
    </div>
  );
}

function DemoStage({ time, playing }: { time: number; playing: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_30%_20%,#3a3a42_0%,#1b1b1f_55%,#0c0c0e_100%)]">
      <div
        className={`absolute -right-[8%] top-1/2 h-[80%] -translate-y-1/2 opacity-[0.12] ${playing ? "savi-drift" : ""}`}
      >
        <RoseMark className="h-full w-auto text-[var(--savi-red)]" />
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
        <span className="rounded-full border border-white/15 bg-black/30 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/50">
          Demo timeline · footage goes here
        </span>
        <span className="font-mono text-4xl font-light tabular-nums text-white/15 sm:text-6xl">{fmtTime(time)}</span>
      </div>
    </div>
  );
}

function CtrlBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid h-8 w-8 place-items-center rounded-lg text-white/90 transition hover:bg-white/10 hover:text-white"
    >
      {children}
    </button>
  );
}

function Toggle({ on, onClick, label, short }: { on: boolean; onClick: () => void; label: string; short: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      title={label}
      className={`flex items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] font-medium transition sm:px-2.5 ${
        on ? "border-[rgba(224,38,58,0.6)] bg-[rgba(224,38,58,0.2)] text-white" : "border-white/15 text-white/55 hover:text-white/80"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${on ? "bg-[var(--savi-red)]" : "bg-white/30"}`} />
      <span className="hidden md:inline">{label}</span>
      <span className="md:hidden">{short}</span>
    </button>
  );
}

const PlayIcon = (p: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={p.className}>
    <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
  </svg>
);
const PauseIcon = (p: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={p.className}>
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </svg>
);
const SkipIcon = (p: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={p.className}>
    <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5" />
    <path d="M3.5 3.5v5h5" />
  </svg>
);
const FullIcon = (p: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={p.className}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
);
