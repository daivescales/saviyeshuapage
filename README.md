# saviyeshuapage

Savi Yeshua's site. Static pages on Vercel, no build step.

| Page | File | What it does |
|---|---|---|
| `/` | `index.html` | Landing page |
| `/checkout/social-confidence`, `/checkout/personal-growth` | `checkout.html` | Whop embedded checkout (Whop Elements, from a checkout configuration made by `api/checkout.js`; falls back to a button to Whop's hosted page if it can't load). After payment the buyer signs in with Whop and lands in the course |
| `/checkout` | `checkout.html` | Course picker |
| `/signin` | `signin.html` | "Continue with Whop" → `/api/auth/login` → Whop → `/api/auth/callback/whop` → `/learn` |
| `/signout`, `/signout?done=1` | `signout.html` | `/api/auth/logout` clears the session, then shows the goodbye screen |
| `/learn`, `/learn/<course>`, `/learn/<course>/<lesson>` | `learn.html` + `assets/learn.js/.css` | Members area: dashboard, course pages, a video player with moment-by-moment notes, a bottom bar on phones (Lessons · Back · Next), a short first-visit guide on each kind of page, and Personal Growth laid out as a book (cover, contents, page-turn reader) |
| any missing URL | `404.html` | Branded "page not found" screen (Vercel serves it automatically) |
| `/terms`, `/privacy`, `/refunds` | `terms.html`, `privacy.html`, `refunds.html` | Legal pages (all sales final). Styles in `assets/legal.css`. |

Whop plan ids, the course app URL and the refund consent text live in `assets/site.js` (`window.SAVI`).
The ankh mark and the Discord mark live in the sprite in `assets/ankh.js`, The faint 3D ankhs (`assets/ankh3d.js`) are now only on the legal pages; the landing, checkout, sign-in and members pages no longer load them. The landing page opens with an intro: the `#ld` block and its script at the top of `index.html` (timing, progress, 2D fallback) plus `assets/intro3d.js` (the 3D scene: particles form the ankh from `assets/ankh.glb`, it burns into chrome, the camera flies through the loop into the site). Full intro for visitors arriving from outside, about 1 second when coming from another page of the site, a fade with reduced motion; Skip/Esc skips it. Add `#intro` to the URL to force the full one, `#intro-slow` for slow motion, `#intro-2d` to see the fallback. The free Discord link is `SAVI.DISCORD` in `assets/site.js`; any link with `data-discord` picks it up.

Hero shows reel 1 (muted loop) with floating chips; nav/avatar photo is `assets/savi-sm.jpg`. Public pages use the floating dark pill nav (`<header class="nav pill">`, styles in `assets/brand.css`); the members area keeps its own bar. The "Who is Savi" section (`#about`) is the bio and credentials block (portrait `assets/savi-portrait.*`, stats, why learn from him, socials). The "Inside Social Confidence" mock player steps through the real beats of the escalator clip (poster copied to `assets/demo-hands.jpg`). Brand colours are red `#d9101c`, black `#0c0b0a` and cream/white; pink is used only for the floating hearts. `assets/brand.js` + `assets/brand.css` hold what every page shares: the ankh beside Savi's name, floating hearts (`data-hearts="12"` on a section), and the **launch offer**: the top bar (`<body data-launch>`), copy-code buttons (`data-code`), countdowns (`data-cd`) and launch prices. Change the code, percentage or end date in `window.SAVI_LAUNCH` at the top of `assets/brand.js`; after the end date it all disappears by itself. The code has to exist in Whop too (Dashboard → Promo codes). The checkout page has a **promo code** link in the order summary. A code applied there (or copied from a `data-code` chip anywhere on the site) is kept in `sessionStorage` (`savi:promo`), so it lasts only while that tab is open: close the tab and it has to be applied again. The summary shows the discount and new total for the launch code, and the code is passed to Whop's embedded checkout (`promoCode`), which is rebuilt with it; Whop itself decides whether a code is valid. Nothing is pre-filled. Motion switches off with reduced motion. There is no loading screen.

**What's inside each course** (the "What you get" list on checkout, any `[data-feats]` box) is one list in `assets/brand.js` (`SAVI_FEATURES`); course titles, prices, taglines, images and badges are in `window.SAVI.COURSES` in `assets/site.js`. The landing page's "Inside Social Confidence" block is plain HTML in `index.html`. On phones a buy bar sticks to the bottom of the landing page after the hero. Members-area perks are `perks` in each course's `outline.json`.

Link previews use `assets/og.jpg` (1200×630). The landing page's videos are posts from Savi's pages that are **not** in the course. They slide endlessly (slow down on hover, can be dragged); the list is `REELS` in `index.html`, files are `assets/videos/reel-N.mp4` (full), `reel-N-loop.mp4` (8s muted preview) and `assets/reel-N.jpg` (poster). Motion is all off with reduced motion.

## Members area (no Supabase, no old app)

First-visit guide: `TOURS` in `assets/learn.js` (dashboard, course home, video lesson, book home, book page). Each shows once per account (localStorage `savi:tour:<user>:<name>` plus a `_tour_<name>` note in synced progress); "Show me around" in the account menu replays it.

Everything runs on this site. The old `savinoclout-rizz-blueprint` app is no longer used.

- **Sign in**: Whop OAuth (`api/auth/*`). Uses the project env vars already set: `NEXT_PUBLIC_WHOP_APP_ID`, `WHOP_CLIENT_SECRET`, `WHOP_API_KEY`, `WHOP_COMPANY_ID`, product ids, `COMP_EMAILS`/`ADMIN_EMAILS` (free access). The Whop app must list `https://<your domain>/api/auth/callback/whop` as a redirect URL.
- **Session**: signed cookie `savi_s` (key = `SESSION_SECRET`, or derived from `WHOP_CLIENT_SECRET` if not set). `/api/me` re-checks Whop every 5 minutes, so purchases and cancellations apply without signing out.
- **Access**: Personal Growth ($450) unlocks both courses. Social Confidence ($250) unlocks only itself.
- **Protection**: `middleware.js` only serves `/vault/<course>/...` (course text, videos) to people who own that course, and sends signed-out visitors from `/learn` to `/signin`.
- **Progress**: saved on the buyer's Whop membership as metadata (`savi_p0…`, `savi_pn`; every ticked lesson and last position, plus the newest notes that fit Whop's limits), in the browser, and in full in Vercel Blob when connected (`BLOB_READ_WRITE_TOKEN`). Failed saves retry. The Whop API key needs the `member:manage` permission.

## Editing the courses

Sources live in `vault/<course>/src/` (protected like the rest of the vault):

- `outline.json` — parts, modules and lesson order
- `*.md` — written lessons (blocks: `:::principle`, `:::example`, `:::try`, `:::steps`). No worksheets or checklists: the courses are for reading and watching
- `clips.json` (Social Confidence) — each video, its live breakdown beats (`at` seconds, `tag`, `live` text, `why`), `mistakes`, and `both` (`him` / `her`: the relationship lesson for men and for women shown under the clip)
- Videos and posters go in `vault/social-confidence/media/`

After any change run `python3 scripts/build-courses.py` (needs `pip install markdown`) and commit the rebuilt `vault/<course>/course.json`.
