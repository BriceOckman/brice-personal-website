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

## Deploy (GitHub Pages)

Pushing to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml),
which builds the site and deploys `dist/` to GitHub Pages. One-time setup in the
repo: Settings → Pages → Source: **GitHub Actions**.

The Vite `base` is set to `/brice-personal-website/` to match the project-pages
URL: https://briceockman.github.io/brice-personal-website/

## Resume

`public/resume.pdf` is the public resume (no phone number), linked from the
hero as view/download. Rebuild it with `docs/build_public_resume.py`
(requires reportlab); do not copy a private resume over it.

## Open

- [ ] Screenshots for projects, if desired.
