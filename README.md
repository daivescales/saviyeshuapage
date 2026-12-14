# saviyeshuapage

Savi Yeshua's site. Static pages on Vercel, no build step.

| Page | File | What it does |
|---|---|---|
| `/` | `index.html` | Landing page |
| `/checkout/social-confidence`, `/checkout/personal-growth` | `checkout.html` | Whop embedded checkout. After payment it sends the buyer to the course app's `/checkout/complete`, which grants access, signs them in and opens the course |
| `/checkout` | `checkout.html` | Course picker |
| `/signin` | `signin.html` | "Continue with Whop" → course app's Whop sign in → `/learn` |
| `/signout`, `/signout?done=1` | `signout.html` | Signs out of the course app (its GET `/api/auth/logout?return=`), then shows the goodbye screen |

Whop plan ids, the course app URL and the refund consent text live in `assets/site.js` (`window.SAVI`).
The floating ankh brand layer is `assets/ankh.js` (add `data-ankh="off"` on `<body>` to turn it off for a page).
