# Pontria Web Repository Guide

Read the [README](README.md), [CONTRIBUTING.md](CONTRIBUTING.md), and the page definitions in `app/docs/content/` before changing the site.

## Development

- Use Node 26.15.1 and pnpm 12.29.0, pinned in `.nvmrc` and `package.json`.
- Run `pnpm typecheck` and `pnpm build` before finishing.
- Public copy and documentation are written in English.
- Documentation pages are typed data in `app/docs/content/*.ts`; update navigation metadata in `app/docs/content/index.ts` when adding or renaming pages.
- Keep external repository links in `app/site-config.ts` instead of hardcoding GitHub URLs in components.
- Screenshots under `public/dashboard/` must come from the Pontria demonstration seed only, never from a real deployment, and must not contain secrets or personal data.
- Do not commit secrets, `.env*`, local screenshots, or build artifacts.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
