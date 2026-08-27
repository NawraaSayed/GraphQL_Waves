# GraphQL Profile Project - Todo

## 1. Setup

- [x] Create Vite + React project
- [x] Clean up boilerplate
- [x] Create Login form UI
- [x] Write project README
- [x] Replace placeholder favicon (`index.html` has a `todo` comment on the `<link rel="icon">` line)

## 2. Authentication

- [x] Implement JWT login request (Basic Auth)
- [x] Store JWT in localStorage
- [x] Decode JWT to get user ID
- [x] Implement logout
- [x] Handle expired/invalid JWT on load (currently a stale token just makes the GraphQL calls fail with a generic error)
- [x] Show a proper loading/disabled state on the login button while the signin request is in flight

## 3. GraphQL Queries

- [x] Write normal query (user info)
- [x] Write nested query (result → user)
- [x] Write argument query (filter by ID)
- [x] Query XP transactions, results, progress, and skills
- [x] Resolve user level via root event (module/piscine) lookup
- [x] Combine the sequential root-event + level requests into the initial `Promise.all` if the API allows it

## 4. Profile Page

- [x] Display basic user info (id, login)
- [x] Display XP amount
- [x] Display audit ratio
- [x] Display level, degree, qualification, country
- [x] Two requests: root event lookup then level lookup, chained after the main `Promise.all`
- [x] Show a friendlier empty/error state instead of the raw error message

## 5. SVG Graphs

- [x] XP over time graph
- [x] Project pass/fail ratio graph
- [x] Skills radar charts (process/technical + language/tech)
- [x] Check XP graph doesn't overflow when total XP is very large or there's only one data point
- [x] Make chart SVGs responsive (they're currently fixed pixel width/height, e.g. 800x400 and 320x320)

## 6. Deployment

- [x] Set Vite `base` path for GitHub Pages in `vite.config.js` (`/GraphQL_Waves/`, matching the `github` remote's repo name)
- [x] Add GitHub Actions workflow (`.github/workflows/deploy.yml`) to build and publish `dist/` to GitHub Pages on push to `main`
- [x] Move background images out of `public/` into `src/assets/` so their CSS `url()` references get base-path-rewritten by Vite (absolute `/...` paths in CSS are not rewritten by Vite's `base`, only asset-graph references are)
- [x] Fix hardcoded `window.location.href = '/'` in the back-button/logout guard to use `import.meta.env.BASE_URL` instead, so it returns to the app root under a subpath
- [ ] Push to both `origin` (learn.reboot01.com, required submission repo) and `github` (hosting mirror)
- [ ] One-time: in the GitHub repo settings → Pages, set Source to "GitHub Actions" so the workflow above can publish
- [ ] Remove leftover `console.log` debug lines (commented out throughout `Profile.jsx`)
- [ ] Double check large assets (e.g. `login-wave.png` is ~2.4MB) before shipping — consider compressing
