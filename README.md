# Pontria Web

[![CI](https://github.com/pontria/pontria-web/actions/workflows/ci.yml/badge.svg)](https://github.com/pontria/pontria-web/actions/workflows/ci.yml)
[![CodeQL](https://github.com/pontria/pontria-web/actions/workflows/codeql.yml/badge.svg)](https://github.com/pontria/pontria-web/actions/workflows/codeql.yml)
[![version](https://img.shields.io/badge/version-0.1.0--alpha.1-f59e0b)](https://github.com/pontria/pontria/releases)
[![status](https://img.shields.io/badge/status-public%20alpha-f59e0b)](https://github.com/pontria/pontria/blob/main/docs/status.md)
[![license](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)

Public website and documentation for [Pontria](https://github.com/pontria/pontria), the open-source, self-hosted control plane for Linux servers, Docker services, high-availability PostgreSQL clusters (Patroni + etcd) and Redis clusters (Sentinel).

This repository contains the landing page, features overview, security page, and English-language product documentation. The application itself lives in the [Pontria repository](https://github.com/pontria/pontria).

## Tech stack

- Next.js 16 App Router, React 19 and TypeScript 5.9
- Tailwind CSS 4 and Fumadocs 16 for the documentation layout, outline and search
- Static documentation content written as typed data under `app/docs/content/`

## Local development

Requirements: Node 26.15.1 and pnpm 12.29.0, pinned in `.nvmrc` and `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

The development server listens on `http://localhost:5173`.

```sh
pnpm typecheck
pnpm build
pnpm start
```

## Project structure

```text
app/
├── page.tsx              Landing page
├── features/             Feature overview
├── security/             Security policy and operational guidance
├── docs/                 Documentation layout, routes and content
│   ├── content/          Typed documentation pages and navigation metadata
│   └── [...slug]/        Documentation article route
├── components/           Shared header and footer
├── api/search/           Fumadocs search endpoint built from the content data
└── site-config.ts        Release version and repository URLs
public/
├── dashboard/            Console screenshots
├── logos/                Open-source engine logos
└── pontria.svg           Pontria mark
```

## Editing documentation

Documentation pages are defined in `app/docs/content/*.ts` and indexed in `app/docs/content/index.ts`. Each page declares its category, slug, metadata, intro, and typed content blocks. Navigation and the `/api/search` index are generated from the same data, so adding a page only requires updating the relevant content file and category.

External links (releases, issues, contributing, security advisories, organization) are centralized in `app/site-config.ts`.

## Screenshots and assets

The images in `public/dashboard/` are captures of the actual Pontria console using the application's built-in demonstration seed on a fresh local SQLite database. They show the English interface in dark mode and contain no real infrastructure, credentials, or personal data.

Engine logos in `public/logos/` identify the open-source projects Pontria orchestrates and remain the property of their respective owners.

## Contributing

Contributions are welcome: content fixes, documentation improvements, accessibility, design refinements, and website tooling. Read [CONTRIBUTING.md](CONTRIBUTING.md) and follow the [Code of Conduct](.github/CODE_OF_CONDUCT.md).

Issues and pull requests are tracked in this repository. For vulnerabilities, follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## License

Pontria Web is distributed under the [Apache License 2.0](LICENSE). See [NOTICE](NOTICE) for copyright and third-party notices.
