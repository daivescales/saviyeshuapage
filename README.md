# saviyeshuapage

Savi Yeshua's site. Static pages on Vercel, no build step.

| Page | File | What it does |
|---|---|---|
| `/` | `index.html` | Landing page |
| `/checkout/social-confidence`, `/checkout/personal-growth` | `checkout.html` | Whop embedded checkout. After payment it sends the buyer to the course app's `/checkout/complete`, which grants access, signs them in and opens the course |
| `/checkout` | `checkout.html` | Course picker |
| `/signin` | `signin.html` | "Continue with Whop" → course app's Whop sign in → `/learn` |
| `/signout`, `/signout?done=1` | `signout.html` | Signs out of the course app (its GET `/api/auth/logout?return=`), then shows the goodbye screen |
| `/terms`, `/privacy`, `/refunds` | `terms.html`, `privacy.html`, `refunds.html` | Legal pages (all sales final). Styles in `assets/legal.css`. The course app's own /terms, /privacy, /refunds redirect here |

Whop plan ids, the course app URL and the refund consent text live in `assets/site.js` (`window.SAVI`).
The ankh mark and the Discord mark live in the sprite in `assets/ankh.js`, which also draws a few faint ankhs in the page margins (add `data-ankh="off"` on `<body>` to turn those off for a page). The free Discord link is `SAVI.DISCORD` in `assets/site.js`; any link with `data-discord` picks it up.

Hero and intro photo: `assets/savi-portrait.jpg/.webp` (graded 4:5 crop of `savi.jpg`); nav/small avatar: `assets/savi-sm.jpg`. The intro plays once per tab session; add `?intro` to the URL to replay it.

Link previews use `assets/og.jpg` (1200×630). The landing page's reel row is an endless loop: reel list is `REELS` in `index.html`.
