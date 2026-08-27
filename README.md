# GraphQL Waves

A personal profile dashboard for [Reboot01](https://learn.reboot01.com) students. It logs in against the platform's auth API, pulls your stats from its GraphQL (Hasura) endpoint, and renders them as a set of hand-built SVG charts — no charting library involved.

## Features

- **Login** — username/email + password, sent as HTTP Basic Auth to get a JWT.
- **Profile info** — id, name, email, campus, degree, qualification, country, level.
- **XP over time** — cumulative XP as a line chart.
- **Pass / fail ratio** — a donut chart built from finished project grades.
- **Audit ratio** — displayed as a stat with a progress indicator.
- **Skills radar** — two radar charts, one for process/technical skills (prog, algo, front-end, back-end, stats, game, devops, tcp) and one for language/tech skills (go, js, html, css, unix, docker, sql).
- Session guard: navigating back after logging in clears the session and returns to the login screen.

## Tech stack

- [React 19](https://react.dev/) + [Vite](https://vite.dev/)
- Plain `fetch` for both REST (auth) and GraphQL calls — no Apollo/urql, no chart library. All data fetching lives in [src/utils/graphql.jsx](src/utils/graphql.jsx) and [src/utils/queries.jsx](src/utils/queries.jsx); all charts are hand-rolled SVG in [src/XPOverTimeChart.jsx](src/XPOverTimeChart.jsx), [src/PassFailChart.jsx](src/PassFailChart.jsx), and [src/SkillsRadarChart.jsx](src/SkillsRadarChart.jsx).
- JWT decoded client-side (no verification, just reading the payload) in [src/utils/jwt.jsx](src/utils/jwt.jsx) to get the user id, then stored in `localStorage`.

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL and log in with your Reboot01 credentials.

### Other scripts

```bash
npm run build    # production build to dist/
npm run preview  # preview the production build locally
npm run lint     # eslint
```

## How it works

1. [Login.jsx](src/Login.jsx) POSTs Basic Auth credentials to `https://learn.reboot01.com/api/auth/signin` and stores the returned JWT in `localStorage`.
2. [Profile.jsx](src/Profile.jsx) decodes the JWT to get the user id, then fires off several GraphQL queries in parallel against `https://learn.reboot01.com/api/graphql-engine/v1/graphql` (user info, XP transactions, exercise results, project progress, skill transactions), plus a follow-up query to resolve the user's current level from their root event (module or piscine).
3. The fetched data is shaped into view state and handed to the chart components, which compute their own SVG geometry (arcs, polylines, radar polygons) directly from the data — no external plotting dependency.

## Project structure

```text
src/
  main.jsx                 # entry point
  App.jsx                  # top-level: shows Login or Profile based on stored JWT
  Login.jsx                # login form
  Profile.jsx              # data fetching + dashboard layout
  XPOverTimeChart.jsx       # SVG line chart
  PassFailChart.jsx         # SVG donut chart
  SkillsRadarChart.jsx      # SVG radar chart
  utils/
    graphql.jsx             # graphqlQuery() fetch wrapper
    queries.jsx              # GraphQL query strings
    jwt.jsx                   # decodeJWT()
    format.jsx                # formatXP(), formatRatio()
```

## Deployment

Builds and deploys to GitHub Pages automatically via [.github/workflows/deploy.yml](.github/workflows/deploy.yml) on every push to `main`. One-time setup: in the GitHub repo's Settings → Pages, set **Source** to "GitHub Actions".

`vite.config.js` sets `base: '/GraphQL_Waves/'` to match the Pages project subpath — update this if the repo is ever renamed or moved to a custom domain (in which case `base: '/'`).

## Status

See [TODO.md](TODO.md) for what's done and what's left.
