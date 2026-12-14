import type { CueType, Phase } from "./types";

export const CUE_META: Record<CueType, { label: string; color: string; blurb: string }> = {
  move: { label: "The Move", color: "#e0263a", blurb: "A deliberate action — what he does and when." },
  body: { label: "Body Language", color: "#f4f4f5", blurb: "Walk, posture, eye contact, distance." },
  line: { label: "What He Says", color: "#f59e0b", blurb: "The actual words, and why they work." },
  read: { label: "The Read", color: "#38bdf8", blurb: "What he's noticing about her reaction." },
  principle: { label: "Principle", color: "#a78bfa", blurb: "The lesson underneath the moment." },
};

export const PHASES: { id: Phase; label: string }[] = [
  { id: "approach", label: "Approach" },
  { id: "open", label: "Open" },
  { id: "compliment", label: "Compliment" },
  { id: "read", label: "Read" },
  { id: "connect", label: "Connect" },
  { id: "close", label: "Close" },
];

export function fmtTime(s: number) {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}
