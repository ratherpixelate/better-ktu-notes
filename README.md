# BetterKTUNotes

Syllabus-aligned study notes for the **KTU 2024 Scheme**. Every page is built from official university syllabi, past question papers, and standard textbook references — designed for year-round study as well as quick phone revision before exams.

**[→ Open the site](https://ratherpixelate.github.io/better-ktu-notes/)**

---

## Currently Live (Semester 3)

| Subject | Code | Branch | Status |
| :--- | :--- | :--- | :--- |
| Engineering Ethics & Sustainable Development | `UCHUT347` | Common | Live |
| Digital Electronics & Logic Design | `GAEST305` | Common | Live |
| Computer Organisation & Architecture | `PCITT302` | IT | Live |
| Data Structures | `PCITT303` | IT | Live |
| Database Management Systems | `PBITT304` | IT | Live |

Each module page includes:

- Syllabus-aligned topic sections with browser-saved revision checkboxes
- Past paper questions mapped to the sections they test
- Worked numericals, algorithm traces, and comparison tables
- Expandable Q&A for likely exam questions with model answers
- Offline availability for opened pages via Service Worker cache

## How it's built

| Layer | Stack |
| :--- | :--- |
| Framework | Next.js 16 (App Router, static export) |
| Language | TypeScript, React 19 |
| Search | Hybrid (Fuse.js + full-text) with semester & subject filters, `Ctrl+K` / `⌘K` |
| Offline PWA | Service Worker (`public/sw.js`) & Web App Manifest (`public/manifest.webmanifest`) |
| Styling | Hand-written CSS, no component library |
| Testing | Playwright E2E suite & static-export offline PWA check (`npm run test:pwa`) |
| Hosting | GitHub Pages via GitHub Actions CI/CD |
| Analytics | Cloudflare Web Analytics (cookie-free) |

The site is fully static — no server, no database, no login. `npm run build` runs `prebuild` (`build-search-index.mjs` + `build-sitemap.mjs`), outputs static HTML into `out/`, and GitHub Actions publishes to Pages on pushes to `main`.

## Project structure

```text
better-ktu-notes/
├── content/
│   ├── semesters/               # Per-semester manifests (s1.json – s8.json)
│   ├── search-index.json        # Generated full-text search corpus
│   ├── toc-data.json            # Grouped table of contents per module
│   └── notes-html/              # Static HTML content for each module
├── src/
│   ├── app/
│   │   ├── layout.tsx           # Root layout, metadata, fonts, SW registration
│   │   ├── page.tsx             # Semester directory & recently updated ledger
│   │   ├── [sem]/               # Semester hub, [subject]/ hub, and [module]/ pages
│   │   ├── notes/[slug]/        # Hash-preserving redirects from legacy URLs
│   │   ├── privacy/             # Privacy Policy
│   │   └── terms/               # Terms of Use & Academic Disclaimer
│   ├── components/
│   │   ├── home/                # SemesterPicker, BranchFilter, ModuleCard, ProgressOverview
│   │   ├── layout/              # Navbar, SemesterDropdown, Breadcrumbs, Footer, SW hook
│   │   ├── notes/               # NoteShell, TableOfContents
│   │   └── search/              # SearchModal
│   ├── hooks/                   # useRevisionProgress, useTheme
│   ├── lib/curriculum.ts        # Manifest lookup, legacy redirects, storage key helper
│   └── styles/globals.css       # Design tokens, layout, typography, print styles
├── scripts/
│   ├── build-search-index.mjs   # Prebuild full-text search index generator
│   ├── build-sitemap.mjs        # Prebuild deterministic site-map.xml generator
│   └── serve-export.mjs         # Local static server for ./out under /better-ktu-notes/
├── tests/
│   ├── e2e.spec.ts              # Playwright E2E suite (dev server)
│   └── pwa-offline.spec.ts      # Offline reload verification (production export)
├── public/                      # Static icons, manifest, sw.js, site-map.xml
└── .github/
    ├── ISSUE_TEMPLATE/          # Wrong content, missing topic, and subject requests
    └── workflows/deploy.yml     # CI/CD pipeline
```

## Getting started

```bash
# Install dependencies
npm install

# Start the dev server on http://localhost:3000
npm run dev

# Production build (outputs to ./out)
npm run build

# Run the E2E test suite
npx playwright test

# Verify offline PWA reload against ./out
npm run test:pwa
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on reporting errors, requesting new subjects, and formatting notes.

## License

**All Rights Reserved** — © 2026 BetterKTUNotes (`ratherpixelate`). See [LICENSE](LICENSE) for full terms.

The notes and site source are public for personal, non-commercial exam preparation. Copying, scraping, mirroring, or republishing any content or code without prior written permission is not permitted.
