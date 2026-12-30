<p align="center">
  <img src="docs/assets/banner.svg" alt="html-portfollo — Obsidian Copper Banner" width="100%" />
</p>

# html-portfollo

> **Repository Status & Honest Assessment:** This repository (`html-portfollo`, note the typo in the repository name) is a **mixed multi-project workspace** containing three unrelated items:
> 1. **Root:** `SentinelVault Secure File Manager` — a React 19 + TypeScript + Vite 6 UI prototype whose `./services/*` imports are **missing** from the repository, so `tsc` and `vite build` fail as committed.
> 2. **`4.3+HTML+Portfolio+Project/`:** Static HTML coursework pages (`movie-ranking` and `birthday-invite` previews).
> 3. **`Ml 3`:** A standalone 111-line MATLAB/Octave ID3 decision tree script (`id3_demonstration()`).
>
> For Rohith S.'s active, production-built portfolio, see **[`rohith45637/portfolio-rohith`](https://github.com/rohith45637/portfolio-rohith)**.

---

## Overview & Multi-Project Layout

```text
html-portfollo/
├── App.tsx, index.tsx, index.html    # SentinelVault React/TS UI (imports missing ./services/*)
├── constants.ts, types.ts            # FileRecord, SecurityStatus, blocked extensions, MAX_FILE_SIZE
├── package.json, tsconfig.json       # React 19.2.3, @google/genai 1.34.0, Vite 6.2.0, TS ~5.8.2
├── vite.config.ts                    # Vite config (injects GEMINI_API_KEY via define — see Security)
├── metadata.json                     # SentinelVault Secure File Manager manifest
├── 4.3+HTML+Portfolio+Project/       # Static HTML5 portfolio coursework (index.html, solution.html)
└── Ml 3                              # Standalone MATLAB/Octave ID3 decision tree demonstration
```

---

## Key Components Observed

- **SentinelVault UI (`App.tsx`, `types.ts`, `constants.ts`):**
  - Defines client-side file upload dashboard UI, search filtering, file size limits (`MAX_FILE_SIZE = 10 MB`), blocked extensions list (`exe`, `js`, `bat`, `sh`, `com`, `msi`, `vbs`, `scr`, `pif`, `cmd`), and calls to `validateFile`, `calculateHash`, `checkMaliciousHash`, `sanitizeFilename`, `saveFile`, `getAllFiles`, `deleteFile`, and `analyzeFileSecurity`.
- **HTML Portfolio Coursework (`4.3+HTML+Portfolio+Project/4.3 HTML Porfolio Project/`):**
  - Introductory static HTML pages linking `./public/movie-ranking.html`, `./public/birthday-invite.html`, `./public/about.html`, and `./public/contact.html`.
- **ID3 Decision Tree (`Ml 3`):**
  - MATLAB/Octave functions `id3_demonstration()`, `build_tree()`, `calculate_gain()`, `entropy()`, and `display_tree()` operating on a 14-row categorical weather dataset (`Outlook`, `Temp`, `Humidity`, `Windy`).

---

## Tech Stack

<p align="center">
  <img src="docs/assets/tech-card.svg" alt="html-portfollo — Verified Stack & Status" width="100%" />
</p>

---

## Verified Architecture & Build Status

<p align="center">
  <img src="docs/assets/architecture.svg" alt="html-portfollo — Multi-Project Layout & Build Blocker" width="100%" />
</p>

---

## Verification & Build Evidence

Executed directly on `redesign/obsidian-copper`:

| Check | Command | Observed Result |
| :--- | :--- | :--- |
| **TypeScript Check** | `npx tsc --noEmit` | **Failed (`exit 2`)** — `TS2307: Cannot find module './services/securityService'`, `'./services/storageService'`, `'./services/geminiService'` in `App.tsx` (lines 16–18) |
| **Vite Build** | `npm run build` (`vite build`) | **Failed (`exit 1`)** — `Could not resolve "./services/securityService" from "App.tsx"` (also warns `/index.css doesn't exist at build time`) |
| **Tests / Lint** | *(None configured)* | No `test` or `lint` scripts in `package.json` |

---

## Development Timeline (`git log`)

| Date | Commit | Author | Summary |
| :--- | :--- | :--- | :--- |
| `2025-08-12` | `3eddf4e`, `855164b` | `rohith45637` | Initial commit & uploaded `4.3+HTML+Portfolio+Project/` coursework files |
| `2026-01-06` | `23de38d` | `rohith45637` | Initial commit for SentinelVault project (`App.tsx`, `vite.config.ts`, `.env.local`, etc.) |
| `2026-03-26` | `1e03261` | `rohith45637` | Added `Ml 3` (ID3 decision tree demonstration functions) |

---

## Installation & Troubleshooting

### Why `npm run build` Currently Fails (`Missing ./services/*`)
`App.tsx` lines 16–18 import three modules that were never committed to the repository:
- `./services/securityService` (`validateFile`, `calculateHash`, `checkMaliciousHash`, `sanitizeFilename`)
- `./services/storageService` (`saveFile`, `getAllFiles`, `deleteFile`)
- `./services/geminiService` (`analyzeFileSecurity`)

To build the SentinelVault frontend, either restore the `services/` directory implementing those typed exports (and create `/index.css` or remove the missing reference in `index.html`), or archive this repository in favor of `rohith45637/portfolio-rohith`.

### Viewing the Static HTML Coursework
Open `4.3+HTML+Portfolio+Project/4.3 HTML Porfolio Project/index.html` directly in any browser.

---

## Security Considerations & Hygiene Fixes

- **Untracked `.env.local`:** `.env.local` (containing a placeholder `GEMINI_API_KEY`) was previously committed to git. On `redesign/obsidian-copper`, it has been removed from git tracking (`git rm --cached .env.local`) and `.gitignore` has been updated to block `.env`, `.env.*`, and `*.local`.
- **Client-Side API Key Exposure Risk in `vite.config.ts`:** Lines 13–16 of `vite.config.ts` use `define` to inline `env.GEMINI_API_KEY` into `process.env.GEMINI_API_KEY` in the client JavaScript bundle. **Never run `vite build` with a real API key under this config**—move Gemini API calls to a backend server before any deployment.
- See [SECURITY.md](SECURITY.md), [`.github/workflows/ci.yml`](.github/workflows/ci.yml), and [`.github/dependabot.yml`](.github/dependabot.yml).

---

## Attribution

- Created by **Rohith S.** (`rohith45637`).
