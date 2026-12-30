# Portfolio

Cody Wakeford's personal site: who he is, how he thinks, and the projects, each told as how and why it
was built. The idea and its direction are in `planning/` (start with `sprint-1.md`).

```bash
bun dev          # the site, hot reloading
bun run build    # pre-render every page into dist/
bun run typecheck
```

A push to `master` puts the site online (`.github/workflows/site.yml`): checked, built, deployed to Cloud Run
with no visitors, checked again at its own address (`deploy/check.sh`), then given the traffic. Work on a branch
to have it only checked. To go back: `gcloud run services update-traffic portfolio --region europe-west1
--to-revisions <an earlier one>=100`. The repository is public: private notes don't go in it.

- A page is a markdown file. Projects live in `src/content/projects/`, one file each; their frontmatter
  (title, summary, years, role, group, order, links) is checked in `src/content/index.ts` and drives the
  sidebar, the routes and the page's head. A bad field fails the build by name.
- The CV is `src/content/cv.ts`, drawn by `Cv.vue` at `/cv`; printed, it has to stay one A4 page.
  The build prints it to the PDF the page offers (`scripts/cv.ts`, needs Chromium or Chrome) and fails if it's longer.
- A diagram is a component in `src/components/diagrams/`, built from `Node` and `Arrow`, answering one question; pages use it by its file name.
- Colours, type and the glass hover (`.hit`) come only from `src/styles/theme.css`; the writing's look is `prose.css`. No cards: content sits on the sky.
- The world behind the page (`src/world/`) is one WebGL picture in art pixels; the game at its foot is
  `src/game/` (rules, no drawing) with its panels in `src/components/pad/`. On a phone
  the panels are `Bar.vue` and `Research.vue`, flown by `Touch.vue` (thumb) or `tilt.ts`; `screen.ts` says which. `src/game/balance.ts` runs at
  every build and throws if a new rocket would be slower or burn shorter than the one that found it.
- Honesty is a hard line: no invented numbers, users or teammates. Everything claimed must be defensible.
