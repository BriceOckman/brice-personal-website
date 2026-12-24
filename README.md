# Brice Ockman — Personal Website

Personal portfolio for Brice Ockman, Forward Deployed Engineer at Mouser and
computer science student at Texas A&M (graduating December 2027).

Built with Vite + React + TypeScript + plain CSS. Light, clean, professional,
with Texas A&M maroon (`#500000`) as the main color. Design brief:
[`docs/design-brief.md`](docs/design-brief.md).

## Milestones

- [x] 1. Design brief (Claude, Dec 14 2026 — light/clean/professional, maroon)
- [x] 2. Scaffold (Vite + React + TypeScript, fonts, design tokens)
- [x] 3. Content sections (hero, about, experience, projects, research, contact)
- [x] 4. Skill tracing + hero repo-grid animation
- [x] 5. Accessibility + meta/OG tags
- [x] 6. Deploy to GitHub Pages

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Theme

`data-theme` on `<html>` (`light` or `dark`) is the only theme state. The inline
script in `index.html` sets it before first paint from the saved choice, or from
the visitor's system setting if there is none. The header toggle changes and
saves it (`src/theme.ts`). Colors are CSS variables at the top of
`src/styles/global.css`; new colors need a light and a dark value there.

## Entrance

On load the photo slides in 24px from the left (500ms) while the headline types
itself (1s in total, however long the text is). Both are CSS animations that start
on the same frame; the times are variables on `.entrance` in `src/styles/global.css`.
`src/motion.tsx` puts that class on `<html>` before the first render and removes it
for good when the animations end, so the entrance can't play twice. Visitors who ask
for reduced motion never get the class.

Without JavaScript, visitors get the finished hero and the list of stages from a
`<noscript>` that `vite.config.ts` renders from the same content (`src/NoScript.tsx`).

## Research diagram

`src/components/federated/` draws the federated learning diagram twice from one
timeline (`model.ts`): as a still SVG in the page itself, and as a Three.js scene
that downloads when the section is about 300px from the screen. Visitors who ask
for reduced motion, or whose browser can't run WebGL, keep the still version and
can still switch methods. It explains the three privacy methods. It doesn't show
the paper's results.

## Deploy (GitHub Pages)

Pushing to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml),
which builds the site and deploys `dist/` to GitHub Pages. One-time setup in the
repo: Settings → Pages → Source: **GitHub Actions**.

The site is served from the root of its own domain, https://briceockman.com/, set in
`public/CNAME`.

## Search and link previews

The canonical URL, link-preview tags and structured data are in `index.html`.
`public/og-image.jpg` is the preview image. After a real content change, update
`lastmod` in `public/sitemap.xml`.

## Resume

`public/resume.pdf` is the public resume (no phone number), linked from the
header and the hero. Rebuild it with `docs/build_public_resume.py`
(requires reportlab); do not copy a private resume over it.

## Open

- [ ] Screenshots for projects, if desired.
