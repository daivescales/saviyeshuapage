# Savi Yeshua site — notes for Claude

Live at https://saviyeshuapage.vercel.app/. Source: GitHub `daivescales/saviyeshuapage` (branch `main`). Vercel deploys automatically on every push to `main`, so **pushing = publishing to the live site**. Never push without the user's OK.

Read `README.md` first: it maps every page, the Whop checkout/sign-in flow, the members area and how to edit the courses.

## Quick facts
- Static HTML/CSS/JS, no build step for the pages. Serverless functions in `api/` (Whop auth, checkout, progress). `middleware.js` protects `/vault/`.
- Landing page: `index.html` + `assets/site.css` + `assets/site.js` (`window.SAVI` holds the five offers, Discord link, refund text). Whop plan ids and prices: `api/_lib/catalog.js`.
- Courses: edit `vault/<course>/src/`, then run `python3 scripts/build-courses.py` and commit the rebuilt `course.json`.
- Secrets live only in Vercel env vars; never put them in files.

## Working rules
- Keep the current look and copy unless the user asks for a change.
- Before editing, `git pull` so the folder matches GitHub (the site may also be edited elsewhere).
- Preview locally (e.g. `python3 -m http.server` for static pages; `/api` and `/learn` need `vercel dev`), then commit, and push only when the user says so.
- Branch `artifact-copy` is an old copy of the early claude.ai artifact version, kept only as a backup. Ignore it.
