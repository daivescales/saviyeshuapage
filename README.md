# saviyeshuapage

Savi Yeshua's site. Static pages on Vercel, no build step.

| Page | File | What it does |
|---|---|---|
| `/` | `index.html` | Landing page |
| `/checkout/basic`, `/checkout/social-confidence`, `/checkout/personal-growth`, `/checkout/private-call`, `/checkout/live-breakdowns` | `checkout.html` | Whop embedded checkout (Whop Elements, from a checkout configuration made by `api/checkout.js`; falls back to a button to Whop's hosted page if it can't load). After payment the buyer signs in with Whop and lands in the course |
| `/checkout` | `checkout.html` | Picker with all five offers |
| `/signin` | `signin.html` | "Continue with Whop" → `/api/auth/login` → Whop → `/api/auth/callback/whop` → `/learn` |
| `/signout`, `/signout?done=1` | `signout.html` | `/api/auth/logout` clears the session, then shows the goodbye screen |
| `/learn`, `/learn/<course>`, `/learn/<course>/<lesson>` | `learn.html` + `assets/learn.js/.css` | Members area: dashboard, course pages, a video player with moment-by-moment notes, a bottom bar on phones (Lessons · Back · Next), a short first-visit guide on each kind of page, and Personal Growth laid out as a book (cover, contents, page-turn reader) |
| any missing URL | `404.html` | Branded "page not found" screen (Vercel serves it automatically) |
| `/terms`, `/privacy`, `/refunds` | `terms.html`, `privacy.html`, `refunds.html` | Legal pages (all sales final). Styles in `assets/legal.css`. |

## The five offers

| Offer | Id (URL, code) | Price | What the buyer gets |
|---|---|---|---|
| Social Confidence Basic | `basic` | $49 | Savi's video + 3 scripts (`vault/basic`) |
| Social Confidence Masterclass | `social-confidence` | $250 | Ten breakdowns + The Savi Effect. No calls (buyers from before Dec 21, 2026 keep theirs) |
| Private Call | `private-call` | $80 | One 30-minute 1:1 call, Discord or phone |
| Live Breakdown Calls | `live-breakdowns` | $150 once | Live group calls on Discord |
| Personal Brand (was Personal Growth) | `personal-growth` | $599 | Social media course + all four above |

- **Server side:** `api/_lib/catalog.js` holds each offer's Whop plan, price and the products/plans that unlock it. A plan id can also be set on Vercel: `WHOP_PLAN_BASIC`, `WHOP_PLAN_SOCIAL_CONFIDENCE`, `WHOP_PLAN_PRIVATE_CALL`, `WHOP_PLAN_LIVE_BREAKDOWNS`, `WHOP_PLAN_PERSONAL_BRAND`.
- **Text, images, step-up offers:** `window.SAVI.COURSES` in `assets/site.js`; "What you get" lists in `assets/brand.js`; the landing cards in `index.html`; members area in `INFO` in `assets/learn.js`.
- **Safety:** an offer with no plan id, or whose Whop price isn't the price in `catalog.js`, shows "This one isn't open yet" at checkout and can't be bought. The reason is in the Vercel logs (`[checkout] … is closed`).
- **Launch code:** only works on offers marked `launch: true` in `assets/site.js` (Masterclass and Personal Brand). The code in Whop must cover the same plans.

**Adding Savi's Basic video:** save it as `vault/basic/media/savi.mp4` (H.264, under 100 MB), with an optional `savi.jpg` poster, run `python3 scripts/build-courses.py basic`, and commit both. Until then the lesson says the video is on its way. Don't open Basic for sale before the video is in.

The Discord link, offer texts and the refund consent text live in `assets/site.js` (`window.SAVI`).
The ankh mark and the Discord mark live in the sprite in `assets/ankh.js`, The faint 3D ankhs (`assets/ankh3d.js`) are on the landing and legal pages; checkout, sign-in and members pages don't load them. The landing page opens with an intro (about 4 seconds): so close to the metal you can't tell what it is, one light slides over it (“Will you notice?”), the camera pulls back to the ankh and Savi's name, then flies through the loop into the site. `assets/intro.js` is the scene (plain WebGL, no libraries), `assets/ankh-gl.js` the model and the metal (rebuilt by `scripts/ankh-mesh.mjs`), and the `#ld` block in `index.html` the markup, styles and controller. Resolution lowers itself on slow devices. Full intro for visitors arriving from outside, about 1 second when coming from another page of the site, a fade with reduced motion or Save-Data; Skip, Esc or the scroll wheel skips it. Add `#intro` to the URL to force it, `#intro-slow` for slow motion, `#intro-at=2.9` to freeze one moment, `#intro-2d` for the version without WebGL. The free Discord link is `SAVI.DISCORD` in `assets/site.js` and `const DISCORD` in `index.html` (change both); any link with `data-discord` picks it up. The Discord button (`.dj` in `assets/brand.css`, round logo `assets/discord.svg`) is in every header except checkout.

The landing and checkout pages are dark (palette at the top of `index.html` and in the `<style>` of `checkout.html`); the one cream object is the thing to act on: the Masterclass card, and the order panel. The red light behind the hero (`#aura`) follows the visitor's cursor or scroll and gets brighter the faster they move. Section order: hero, videos, inside the Masterclass (one approach open, nine locked titles from `vault/social-confidence`), plans, who is Savi, FAQ, last call.

**Plans** (`#courses`): three cards, each opened by a line the visitor recognises (“I freeze.” / “I talk. Then it fades.” / “I want all of it.”), a comparison table that stays closed until tapped, and the two kinds of calls as rows. Offers that can't be bought yet are marked by themselves: the page asks `GET /api/checkout`, and a closed offer (`data-offer`) shows “not open yet” and a button to Discord. When its plan works in Whop it turns back into a buy button within a few minutes, no edit needed.

Hero plays Savi's most liked post (instagram.com/p/DfjaEStITR7, the same clip as reel 5) from start to end, muted, on repeat: `assets/videos/hero-roses.mp4` (`hero-roses-sm.mp4` up to 900px wide), poster `assets/hero-roses.jpg`. Up to 900px it fills the whole first screen with the words on top; wider, it sits in a metal frame and lights the background (`#amb`). The captions that follow the video are the list `B` in `index.html` (`[second, text]`). Tapping it, or “Watch first”, opens reel 5 with sound at the same second. The like and comment counts (2.3M, 127K, read off Instagram on Dec 26, 2026) are typed into the hero markup. To swap the video, use new file names (images are cached for a year); nav/avatar photo is `assets/savi-sm.jpg`. Public pages use the floating dark pill nav (`<header class="nav pill">`, styles in `assets/brand.css`); the members area keeps its own bar. The "Who is Savi" section (`#about`) is the bio and credentials block (photo, two short paragraphs, socials). The "Inside Social Confidence" mock player steps through the real beats of the escalator clip (poster copied to `assets/demo-hands.jpg`). Brand colours are red `#d9101c`, black `#0c0b0a` and cream/white; pink is used only for the floating hearts. `assets/brand.js` + `assets/brand.css` hold what every page shares: the ankh beside Savi's name, floating hearts (`data-hearts="12"` on a section), and the **launch offer**: the top bar (`<body data-launch>`), copy-code buttons (`data-code`), countdowns (`data-cd`) and launch prices. Change the code, percentage or end date in `window.SAVI_LAUNCH` at the top of `assets/brand.js`; after the end date it all disappears by itself. The code has to exist in Whop too (Dashboard → Promo codes). The checkout page has a **promo code** link in the order summary. A code applied there (or copied from a `data-code` chip anywhere on the site) is kept in `sessionStorage` (`savi:promo`), so it lasts only while that tab is open: close the tab and it has to be applied again. The summary shows the discount and new total for the launch code, and the code is passed to Whop's embedded checkout (`promoCode`), which is rebuilt with it; Whop itself decides whether a code is valid. Nothing is pre-filled. Motion switches off with reduced motion. Sections out of view stop animating.

**What's inside each course** (the "What you get" list on checkout, any `[data-feats]` box) is one list in `assets/brand.js` (`SAVI_FEATURES`); course titles, prices, taglines, images and badges are in `window.SAVI.COURSES` in `assets/site.js`. The landing page's "Inside Social Confidence" block is plain HTML in `index.html`. On phones a buy bar sticks to the bottom of the landing page after the hero. Members-area perks are `perks` in each course's `outline.json`.

Link previews use `assets/og.jpg` (1200×630). The landing page's videos are posts from Savi's pages that are **not** in the course. They slide endlessly (slow down on hover, can be dragged); the list is `REELS` in `index.html`, files are `assets/videos/reel-N.mp4` (full), `reel-N-loop.mp4` (8s muted preview) and `assets/reel-N.jpg` (poster). Motion is all off with reduced motion.

## Members area (no Supabase, no old app)

First-visit guide: `TOURS` in `assets/learn.js` (dashboard, course home, video lesson, book home, book page). Each shows once per account (localStorage `savi:tour:<user>:<name>` plus a `_tour_<name>` note in synced progress); "Show me around" in the account menu replays it.

Everything runs on this site. The old `savinoclout-rizz-blueprint` app is no longer used.

- **Sign in**: Whop OAuth (`api/auth/*`). Uses the project env vars already set: `NEXT_PUBLIC_WHOP_APP_ID`, `WHOP_CLIENT_SECRET`, `WHOP_API_KEY`, `WHOP_COMPANY_ID`, product ids, `COMP_EMAILS`/`ADMIN_EMAILS` (free access by email). Free access by Whop account: `COMP_USERS` in `api/_lib/whop.js` (Savi's own account is there). The Whop app must list `https://<your domain>/api/auth/callback/whop` as a redirect URL.
- **Session**: signed cookie `savi_s` (key = `SESSION_SECRET`, or derived from `WHOP_CLIENT_SECRET` if not set). `/api/me` re-checks Whop every 5 minutes, so purchases and cancellations apply without signing out.
- **Access**: Personal Brand unlocks everything. Every other offer unlocks only itself. Calls have no lessons, only a "what to do now" page (`/learn/private-call`, `/learn/live-breakdowns`).
- **Protection**: `middleware.js` only serves `/vault/<course>/...` (course text, videos) to people who own that course, and sends signed-out visitors from `/learn` to `/signin`.
- **Progress**: saved on the buyer's Whop membership as metadata (`savi_p0…`, `savi_pn`; every ticked lesson and last position, plus the newest notes that fit Whop's limits), in the browser, and in full in Vercel Blob when connected (`BLOB_READ_WRITE_TOKEN`). Failed saves retry. The Whop API key needs the `member:manage` permission.

## Editing the courses

Sources live in `vault/<course>/src/` (protected like the rest of the vault):

- `outline.json` — parts, modules and lesson order
- `*.md` — written lessons (blocks: `:::principle`, `:::example`, `:::script`, `:::try`, `:::steps`). No worksheets or checklists: the courses are for reading and watching
- `clips.json` (Social Confidence) — each video, its live breakdown beats (`at` seconds, `tag`, `live` text, `why`), `mistakes`, and `both` (`him` / `her`: the relationship lesson for men and for women shown under the clip)
- Videos and posters go in `vault/social-confidence/media/`

After any change run `python3 scripts/build-courses.py` (needs `pip install markdown`) and commit the rebuilt `vault/<course>/course.json`.
