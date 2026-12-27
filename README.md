<div align="center">

# 📄 Vitae

### Private, browser-only ATS resume studio

Build your resume with a live multi-page A4 preview, check it against<br>a job description and export to PDF or Word with selectable text

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

<br>

[Features](#-features) · [Quick Start](#-getting-started) · [Structure](#-project-structure) · [Deploy](#-deploy) · [Privacy](#-privacy)

</div>

---

## ✨ Features

| | Feature | Highlights |
|:-:|---|---|
| 🧾 | **4 ATS-friendly templates** | Classic, Modern, Compact and Academic, single-column; switching never loses data |
| 🔤 | **22 fonts** | 10 sans-serif, 9 serif, 3 monospace; size `Auto` or `8`–`12 pt`; 3 spacing options; no external font downloads |
| 👀 | **Live A4 preview** | Matches the PDF, with separate pages, page count and heading keep-with-next |
| 📤 | **PDF & Word export** | Real selectable text, lazy-loaded exporters, optional portfolio QR code in PDF |
| 🎯 | **ATS checks** | Keyword match score, bullet action-verb and metric tips, readiness checklist |
| 💾 | **Autosave & backup** | Saved in your browser, validated JSON import and export |
| 🎨 | **Nude & grid theme** | Light and dark modes, 320px phones to wide desktops, sample resume loader |
| ♿ | **Accessibility** | WCAG AA contrast and ≥44×44px touch targets |

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Framework | React |
| Build tool | Vite |
| PDF export | `jsPDF` |
| Word export | `docx` |
| Storage | `localStorage` |

---

## 🚀 Getting Started

**Prerequisites:** Node.js 18 or newer.

```bash
npm install          # install dependencies
npm run dev          # start the development server
npm run build        # production build to dist/
npm run preview      # preview the build
npm run lint         # lint
```

Open the URL printed by Vite (usually `http://localhost:5173`).

> [!WARNING]
> Don't open `dist/index.html` directly via `file://`. ES module paths require a local server.

---

## 🗂 Project Structure

<details>
<summary><b>Click to expand</b></summary>

```text
src/
├── App.jsx                # Editor shell, toolbar, template picker, backup & footer
├── data.js                # Empty/example resume data & optional sections
├── styles.css             # Light/dark theme, grid canvas & responsive rules
├── components/
│   ├── Fields.jsx         # Inputs, entry controls & bullet editor
│   ├── Insights.jsx       # Match ring, keyword grid & checklist
│   └── ResumePreview.jsx  # Scaled multi-page A4 preview
└── utils/
    ├── analysis.js        # Keywords, bullet feedback & checklist logic
    ├── dates.js           # UTC-safe date formatting
    ├── exportDocx.js      # DOCX generator
    ├── exportPdf.js       # PDF generator with QR support
    ├── exporters.js       # Re-export barrel
    ├── normalize.js       # Validation, legacy migration & backups
    └── templates.js       # Shared layout spec, templates, fonts & sizes
```

</details>

---

## 📦 Deploy

No server or environment variables are required.

| Setting | Vercel | Netlify |
|---|---|---|
| Framework preset | Vite | Not needed |
| Build command | `npm run build` | `npm run build` |
| Output / publish directory | `dist` | `dist` |

---

## 🔒 Privacy

> [!IMPORTANT]
> Resume data is saved locally in your browser and never leaves your device. There is no backend, account or analytics. Use **Export JSON** to back up or move your resume (`vitae-resume-data.json`).

Autosave uses the `vitae-resume-v1` key, migrates legacy `clearcv-*` keys and backs up unreadable data before overwriting it.

---

[GitHub](https://github.com/atiqahadryiana) · [LinkedIn](https://www.linkedin.com/in/sitinuratiqahadryiana)

</div>
