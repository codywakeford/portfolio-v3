# Portfolio

Cody Wakeford's personal site: who he is, how he thinks, and the projects, each told as how and why it
was built. The idea and its direction are in `planning/` (start with `sprint-1.md`).

```bash
bun dev          # the site, hot reloading
bun run build    # pre-render every page into dist/
bun run typecheck
```

- A page is a markdown file. Projects live in `src/content/projects/`, one file each; their frontmatter
  (title, summary, years, role, group, order, links) is checked in `src/content/index.ts` and drives the
  sidebar, the routes and the page's head. A bad field fails the build by name.
- Colours, type and the glass hover (`.hit`) come only from `src/styles/theme.css`; the writing's look is `prose.css`. No cards: content sits on the sky.
- The world behind the page (`World.vue`) and the ground (`Ground.vue`) are placeholders until the
  renderer and the game.
- Honesty is a hard line: no invented numbers, users or teammates. Everything claimed must be defensible.
