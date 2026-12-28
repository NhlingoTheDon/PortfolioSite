# Crafffolio — Nhlanhla Shabangu's Portfolio

A dark-themed, single-page portfolio for Nhlanhla Shabangu, a software engineering student. Built with React 19, TypeScript, Vite, and Tailwind CSS v4.

## Features

- **Animated hero:** ASCII-portrait background, name, and tagline.
- **Sticky navigation:** Section links for Home, About, Education, Projects, Skills, and Contact; active-section highlighting, quick search, and a sticky bar that appears after scrolling past the hero.
- **About and education:** Biography, education timeline, cursor-reactive bitmap-wave canvas, and parallax portrait background.
- **Project showcase:** Scroll-driven showcase of six projects, with category, year, stack, summary, highlights, images, and a detail view for each project.
- **Skills:** Animated tool tiles with proficiency levels across languages, frontend, backend, database, and tooling, plus a skills list.
- **Contact modal:** “Start Your Project” form with name, email, service topic (Web Design, Development, Brand Identity, or Full Package), and details. It validates inputs and displays a local confirmation summary after submission.
- **Animated section dividers:** Canvas-based water, flow-gradient, and symbol-wave transitions.
- **Reduced-motion support:** Canvas animations back off when the operating system reports `prefers-reduced-motion`.
- **Runtime performance optimizations:** Off-screen canvas and symbol-wave `requestAnimationFrame` loops pause when scrolled out of view or when the tab is hidden, below-the-fold sections and modals are code-split with `React.lazy` and `Suspense`, off-screen images use `loading="lazy"` and `decoding="async"`, and static cards avoid overlapping `backdrop-blur` layers.

## What the site does not do

- **No backend or data transmission.** The contact form is client-only: after validation it displays a confirmation locally. It does not send email or post or store form data.
- **No AI features.** The app does not use Google AI Studio or the Gemini API at runtime. No `GEMINI_API_KEY` or `.env` file is needed. The `@google/genai` dependency in `package.json` is unused.
- **No authentication, database, analytics, or cookies.** The site does not use persistent browser storage such as `localStorage`.
- **No CMS or routing.** Content is hard-coded in components under `src/components/`, and navigation scrolls to sections by `#id` on this single page.
- **No defined favicon.** A browser request for `/favicon.ico` may return 404; this is harmless.

## Tech stack

- React 19 and TypeScript
- Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- `lucide-react` icons
- Plus Jakarta Sans, loaded from Google Fonts in `index.html` (the only external network request; the rest of the site is local)

## Prerequisites

- Node.js 20+ (developed with Node.js 24)
- npm

## Run locally

```sh
npm install --legacy-peer-deps
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

The legacy peer-dependency flag is currently needed because `package.json` pins `esbuild` to `^0.25.0`, while Vite 8 expects `esbuild` `^0.27` or `^0.28`; a plain `npm install` fails with an `ERESOLVE` peer-dependency error. The flag allows installation to proceed. Alternatively, update `esbuild` to `^0.27.0` in `package.json` and use a plain `npm install`.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server on port 3000. |
| `npm run build` | Create the production build in `dist/`. |
| `npm run preview` | Serve the built `dist/` site locally for preview. |
| `npm run lint` | Type-check with `tsc --noEmit`. |
| `npm run clean` | Remove `dist/` and `server.js` (uses `rm -rf`, so it is Unix-only; on Windows, delete `dist/` manually). |

## Project structure

```text
public/assets/aistudio/   # Background images/GIFs used via URL paths
src/
  App.tsx                 # Page composition (hero and sections)
  main.tsx                # React entry point
  index.css               # Tailwind and custom styles/animations
  assets/images/          # Project and gallery images (referenced by URL path)
  components/
    Navbar.tsx            # Header, sticky nav, search, active-section tracking
    MenuOverlay.tsx       # Full-screen menu
    AboutEducationSection.tsx
    ProjectsSection.tsx   # Project data lives here
    SkillsSection.tsx     # Skill and tool data lives here
    ContactModal.tsx      # Client-only contact form
    *Divider.tsx          # Canvas section dividers
    BitmapWaveCanvas.tsx
    TechStackIcons.tsx
    FeatureIcons.tsx
    CrafffolioLogo.tsx
```

## Customizing content

- **Projects:** Edit the `PROJECTS` array in `src/components/ProjectsSection.tsx` and add images to `src/assets/images/`.
- **Skills:** Edit `TOOL_SKILLS` and the bar skills in `src/components/SkillsSection.tsx`.
- **Education:** Edit `educationItems` in `src/components/AboutEducationSection.tsx`.
- **Contact topics:** Edit `projectTopics` in `src/components/ContactModal.tsx`.
- **Metadata and title:** Edit the `<title>` and meta description in `index.html`.

## Deploying

Run `npm run build` to generate the static site in `dist/`. A small Vite plugin in `vite.config.ts` copies `src/assets` into `dist/src/assets` so root-relative image paths such as `/src/assets/images/...` continue to resolve. Host the `dist/` directory on any static host, such as GitHub Pages, Netlify, or Vercel.
