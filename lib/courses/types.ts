// ─────────────────────────────────────────────────────────────
// Savi Yeshua — course data model
// Everything on the course pages is driven by these types, so adding
// a lesson = adding an object. No page code changes needed.
// ─────────────────────────────────────────────────────────────

/** What kind of thing an on-video pop-up is pointing out. */
export type CueType = "move" | "body" | "line" | "read" | "principle";

/** Stage of the interaction. Drives the phase tracker at the top of the player. */
export type Phase = "approach" | "open" | "compliment" | "connect" | "read" | "close";

export interface Cue {
  id: string;
  /** seconds */
  start: number;
  /** seconds */
  end: number;
  type: CueType;
  phase?: Phase;
  title: string;
  text: string;
  /** Exact words Savi says in this moment (optional). */
  quote?: string;
  /** Key moment: gets a bigger marker, and "Pause on key moments" stops here. */
  key?: boolean;
}

export interface Breakdown {
  id: string;
  title: string;
  /** Path to the clip, e.g. /videos/flower-01.mp4. Leave empty to run the timed demo with no video. */
  src?: string;
  poster?: string;
  /** Only used for the demo mode (no src). Real videos read their own length. */
  duration?: number;
  cues: Cue[];
}

export interface WorksheetPrompt {
  id: string;
  label: string;
  placeholder?: string;
}

/** Content blocks that make up a lesson. Text supports **bold**. */
export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "quote"; text: string; by?: string }
  | { type: "callout"; tone: "rule" | "tip" | "warning"; title: string; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "framework"; title: string; steps: { title: string; text: string }[] }
  | {
      type: "compare";
      left: { label: string; items: string[] };
      right: { label: string; items: string[] };
    }
  | { type: "assignment"; id: string; title: string; steps: string[]; note?: string }
  | { type: "worksheet"; id: string; title: string; prompts: WorksheetPrompt[] }
  | { type: "breakdown"; id: string }
  | { type: "legend" }
  | {
      type: "brand-card";
      title: string;
      /** ref = "worksheetId.promptId" */
      fields: { label: string; ref: string }[];
    };

export interface Lesson {
  slug: string;
  title: string;
  minutes: number;
  summary: string;
  /** "wide" gives the lesson the full-width layout (used for video breakdowns). */
  layout?: "wide";
  blocks: Block[];
}

export interface Module {
  slug: string;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface Course {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  price?: string;
  /** Short label on the course card, e.g. "Video breakdowns + drills" */
  format: string;
  modules: Module[];
}
