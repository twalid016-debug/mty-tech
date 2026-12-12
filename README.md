# MTY Tech — Modern Technology for Youth
# إم تي واي تك — تكنولوجيا حديثة من أجل الشباب

Bilingual (English / Arabic, LTR / RTL) website built with React, TypeScript and Vite.

## Features
- Scroll-controlled intro animation (M · T · Y → MTY Tech) with Skip option
- 3D screen-flip language switch (EN ⇄ AR) with full RTL layout
- Dark (default) and light themes, saved in `localStorage`
- Laptop-mockup concept projects, founders section, validated contact form
- Respects `prefers-reduced-motion`

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # preview the production build
```

## Deploy to GitHub Pages
1. Create a repository and push this project to the `main` branch.
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml` and publishes the site.

## Structure
```
public/brand/   official MTY Tech logos (SVG) — do not recolor or distort
src/App.tsx     intro, navigation, sections, theme + language flip
src/i18n.ts     all English and Arabic text
src/styles.css  design tokens, themes, layout, responsive rules
```

## Notes
- The contact form validates input only. It does **not** send messages: connect a service
  (Formspree, EmailJS or your own API) at the `TODO` in `submit()` inside `src/App.tsx`.
- Projects shown are concept/demo projects, not client work.
- Fonts (Montserrat, Alexandria) are bundled via `@fontsource` (SIL OFL).
