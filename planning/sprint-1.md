# Sprint 1: the site's shape

_Started and closed 2026-12-13._

## The idea, pinned

A personal site laid out like docs: a sidebar on the left (name, bio, overview, projects, socials), the
writing in the middle like a blog post, and an "on this page" list on the right that lights the section
being read. Centred, about 1240px. No cards: everything is laid straight on the sky, as the ArcLabs site
is; glass is for what you touch (a link's hover is a tight pane of it). The accent is earth blue.

Behind it is one world, seen at night. The page is a frame in the lower atmosphere, roughly its
first kilometre: most stars are hidden by the air. The page's footer is the ground, with a launch pad.
At the bottom there's a rocket game: launch, fail, earn points, upgrade, go further. A run flies up past
the page and far above it, through the airglow line, and into space, where the colours open up.
The world is drawn as an ASCII-style render, characters as a medium rather than a terminal grid
(see the ASCII MMORPG references), but not strictly one character per cell.

## Built

- Vite + Vue 3 + vue-router, pre-rendered by vite-ssg so every page has real HTML and link previews.
- Pages are markdown (`src/content`), each project one file; its frontmatter is checked at the seam
  (`src/content/index.ts`) and drives the sidebar, the routes and each page's head.
- `DocPage` wraps every page: header, writing, previous/next, contents. `Callout` and `Figure` are
  usable in markdown by name.
- Colours, type (Geist, Geist Mono) and the glass hover (`.hit`) from `styles/theme.css`, with a solid
  fallback (`html[data-glass=off]`, and `prefers-reduced-transparency`).
- Sections number themselves (`01`); a page's header has a label, title, summary and a facts row.
- Smooth scrolling to headings and between pages; both side lists stick as you read.
- `World`: a still star field. TEMP until the renderer.
- `Ground`: a drawn silhouette and an empty pad. TEMP until the game.
- Small screens: the sidebar shrinks to the name and a menu; the contents list hides below 1100px.

## Changed along the way

The first look had glass panels for the sidebar and the writing, a top bar and a green accent. Cody
judged it not clean enough: the panels, the bar and the transitions went, the hover became glass, and
the accent became earth blue.

## Learned

- Vite 8's CSS minifier keeps only the last of `backdrop-filter` / `-webkit-backdrop-filter`:
  write the prefixed one first or the glass silently stops blurring.
- unplugin-vue-markdown now runs on markdown-exit, so markdown-it plugins don't type-check;
  heading ids are our own small plugin (`build/headings.ts`), Shiki is `@shikijs/markdown-exit`.

## Next

- Real content: the overview, then ArcLabs, Axon and Terraverse as decision records.
- The real social handles, email and domain (`src/site.ts`).
- The overview's title: a statement of what he does, not his name again.
- Sprint 2: the world renderer. Then the game.
