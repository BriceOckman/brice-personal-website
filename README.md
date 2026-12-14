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

## Deploy (GitHub Pages)

Pushing to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml),
which builds the site and deploys `dist/` to GitHub Pages. One-time setup in the
repo: Settings → Pages → Source: **GitHub Actions**.

The Vite `base` is set to `/brice-personal-website/` to match the project-pages
URL: https://briceockman.github.io/brice-personal-website/

## Before launch

- [ ] Add the real resume at `public/resume.pdf` (public version, no phone
      number). See `public/resume-README.txt`.
- [ ] Confirm project/paper links and add screenshots if desired.
