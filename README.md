# ⬡ Prism

Design token management platform — a self-hosted, plug-and-play alternative to Tokens Studio.

## What it does

- **Figma plugin** — edit tokens, sync to/from Figma Variables, push to GitHub
- **Web app** — visual token editor with graph view, theming, and export
- **CLI** — build tokens from JSON → CSS / SCSS / JS / TS / iOS Swift / Android XML
- **File-based storage** — zero external services, everything lives in `packages/web/data/`

## Quick start

```bash
# Install
pnpm install

# Seed example IBM Carbon projects
pnpm tokens:seed

# Start web app (localhost:3001)
pnpm dev:web

# Watch-build Figma plugin
pnpm dev:plugin

# Generate token output files
pnpm tokens:build
```

## Project structure

```
packages/
  web/        Next.js token management UI (localhost:3001)
  plugin/     Figma plugin (load via manifest.json in Figma Desktop)
  shared/     Shared token types + utilities
  cli/        Build tokens → CSS/JS/Swift/XML

packages/web/data/    Token storage (JSON files, git-tracked)
dist/tokens/          Generated output (git-ignored, rebuilt by CLI)
scripts/              Seed scripts
```

## Figma plugin setup

1. Open Figma Desktop → Plugins → Development → Import plugin from manifest
2. Select `packages/plugin/manifest.json`
3. Run Prism from the Plugins menu

## End-to-end sync flow

```
Edit token in Prism web
  → auto-saved to packages/web/data/
  → Figma plugin: Sync tab → Pull from Prism → Apply to Figma Variables
  → Web: Sync → Push to GitHub → devs git pull → pnpm tokens:build
```

## Token build output

Running `pnpm tokens:build` outputs to `dist/tokens/{project-name}/`:

| File | Use |
|------|-----|
| `tokens.css` | CSS custom properties (`:root { --color-brand-primary: … }`) |
| `tokens.scss` | SCSS variables |
| `tokens.js` | ES module (`export const tokens = { … }`) |
| `tokens.d.ts` | TypeScript types |
| `tokens.ios.swift` | iOS Swift struct |
| `tokens.android.xml` | Android resources XML |
| `tokens.json` | Raw W3C token JSON |

## GitHub sync

In the Prism web app, click **Sync** → enter your GitHub repo details + PAT (repo scope).  
In the Figma plugin, go to the **Sync** tab → GitHub section.

---

Built for internal design system teams. No cloud dependencies, no accounts required.
