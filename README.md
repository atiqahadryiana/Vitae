# ClearCV

A private, browser-only ATS resume builder with live preview, keyword matching, bullet feedback, autosave, and selectable-text PDF/DOCX exports.

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. For a production check:

```bash
npm run build
npm run preview
```

The production files are written to `dist/`.

## Deploy

### Vercel

1. Import this folder or its Git repository into Vercel.
2. Framework preset: **Vite**.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Deploy. No environment variables are required.

### Netlify

1. Add the repository as a new site.
2. Build command: `npm run build`.
3. Publish directory: `dist`.
4. Deploy. No server or environment variables are required.

## Privacy and exports

Resume data is saved in `localStorage` under `clearcv-resume-v1`. It never leaves the browser. JSON export is provided for backup and transfer. PDF files are generated with jsPDF as selectable text, and Word files are generated with `docx`.
