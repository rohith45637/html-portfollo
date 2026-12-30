# Security Policy

## Supported Versions

This repository is an archival multi-project workspace (`SentinelVault` prototype, `4.3+HTML+Portfolio+Project/`, and `Ml 3`). Active portfolio maintenance takes place in `portfolio-rohith`.

## Reporting a Vulnerability

Please report any security issues privately to:

- **Contact:** `rohiithsaravanakumar@gmail.com`
- **Subject Prefix:** `[SECURITY] html-portfollo`

## Important Security Notice (`vite.config.ts` & `.env.local`)

- `.env.local` was previously tracked in git with a placeholder `GEMINI_API_KEY` value and has been untracked on `redesign/obsidian-copper`. Never commit real `.env*` files.
- `vite.config.ts` currently injects `GEMINI_API_KEY` into the browser bundle via `define` (`process.env.GEMINI_API_KEY`). **Do not deploy or build with a real secret key in client-side `define`**; proxy Gemini requests through a backend API instead.
- `App.tsx` references `./services/securityService`, `./services/storageService`, and `./services/geminiService`, which are missing from this repository.
