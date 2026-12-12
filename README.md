# MTY Tech

A bilingual (English/Arabic) React + TypeScript + Vite website for MTY Tech.

## Run locally

Requirements: Node.js 20 or newer.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Build and preview

```bash
npm run build
npm run preview
```

The production website is generated in `dist/`.

## Deploy to GitHub Pages

This repository is configured for the repository name **`mty-tech`** and the URL:

`https://YOUR-GITHUB-USERNAME.github.io/mty-tech/`

1. Create a GitHub repository named `mty-tech`.
2. Upload the contents of this project folder (not the ZIP file) to the repository root.
3. Commit the files to the `main` branch.
4. In the repository, open **Settings → Pages**.
5. Under **Build and deployment → Source**, select **GitHub Actions**.
6. Open the **Actions** tab and wait for **Deploy MTY Tech to GitHub Pages** to finish successfully.
7. Your website will be available at `https://YOUR-GITHUB-USERNAME.github.io/mty-tech/`.

If you use a different repository name, update the `base` value in `vite.config.ts` to `/<YOUR-REPOSITORY-NAME>/` before pushing.

## Contact form note

The contact form currently validates the fields in the browser only. It does not send or store messages. Connect a backend or a form service before using it to receive real enquiries.
