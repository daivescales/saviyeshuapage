# saviyeshuapage

Savi Yeshua's site. A Next.js 14 app on Vercel.

- `/`: the landing page. It's still the original static file at `public/index.html`, with images in `public/assets/`.
  The Whop links live in the `WHOP` object at the top of its script.
- `/courses`: the course portal (The Savi Effect + The Brand Blueprint).

```bash
npm install
npm run dev   # http://localhost:3000
```

## Routes
| Route | What it is |
|---|---|
| `/courses` | Library with both courses and progress |
| `/courses/the-savi-effect` | Course 1 overview |
| `/courses/brand-blueprint` | Course 2 overview |
| `/courses/<course>/<lesson>` | Lesson page (sidebar, blocks, complete + next) |
| `/studio` | Breakdown Studio for timing the pop-ups. **Dev only.** In production it returns 404 unless `NEXT_PUBLIC_ENABLE_STUDIO=true` is set |

## Adding a video breakdown (the pop-ups)
1. Put the clip at `public/videos/flower-02.mp4` (or anywhere with a URL; see the video hosting note).
2. Run `npm run dev`, open `/studio`, click **Choose video** and pick the clip.
3. Play it. Press **N** the moment Savi does something, then type the title, what he said and why it works.
   Use **[** and **]** to set the start and end to the current time. Tick **Key moment** for the big ones.
4. Click **Download .json** and save it as `lib/courses/breakdowns/flower-02.json` (set the video path first).
5. Register it in `lib/courses/index.ts`:
   ```ts
   import flower02 from "./breakdowns/flower-02.json";
   export const BREAKDOWNS = { [flower01.id]: flower01 as Breakdown, [flower02.id]: flower02 as Breakdown };
   ```
6. Add a lesson in `lib/courses/confidence.ts` with `{ type: "breakdown", id: "flower-02" }` and `layout: "wide"`.

`flower-01.json` is a **demo**. It has no video and runs on a timer so you can show Savi the experience today.
Once the real clip is downloaded, open it in the Studio ("Open existing…"), load the video, and retime each moment.

## Editing content
- All lesson text is in `lib/courses/confidence.ts` and `lib/courses/brand.ts`. The pages update automatically.
- Block types: `p`, `h`, `quote`, `callout`, `list`, `framework`, `compare`, `assignment`, `worksheet`, `breakdown`, `legend`, `brand-card`. Write `**bold**` in any text.

## Locking it behind Whop
`lib/courses/access.ts` → `hasAccess()` currently returns `true`. Replace it with a Whop membership check
(Sign in with Whop, then check the membership on the server) and fill in `CHECKOUT_URLS`. Lesson pages already show the locked screen when it returns false.

**Video hosting:** anything in `public/` can be opened by anyone who has the URL, even when the pages are locked, and big MP4s bloat the repo.
Before launch, host the paid clips on a private video service with signed URLs (Mux, Cloudflare Stream, Bunny Stream) and put that URL in the breakdown's `src`.

## Progress
Lesson completion, assignment checkboxes and worksheet answers save to `localStorage` through
`lib/courses/progress.ts`. To sync across devices later, swap the two hooks in that file for API calls. Nothing else needs to change.
