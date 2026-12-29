# Contributing to Pontria Web

Thank you for your interest in the project. Contributions are welcome: content fixes, documentation improvements, accessibility, design refinements, translations discussed in an issue, and website tooling.

The website documents [Pontria](https://github.com/pontria/pontria). Application bugs, feature requests, and vulnerabilities belong in the [application repository](https://github.com/pontria/pontria) unless they affect this website.

## Prerequisites

- Node and pnpm at the versions pinned in `.nvmrc` and `package.json` (Node 26.15.1, pnpm 12.29.0)

```sh
pnpm install --frozen-lockfile
pnpm dev
```

The development server listens on `http://localhost:5173`.

## Quality

```sh
pnpm typecheck
pnpm build
```

Run both commands before opening a pull request. The build must produce the static documentation pages and the search route without errors.

## Editing content

- Documentation pages live in `app/docs/content/*.ts` and are indexed in `app/docs/content/index.ts`. Keep the typed block structure and update the relevant category when adding or renaming a page.
- Internal links must point to an existing `/docs/<category>/<slug>` route or an existing section anchor.
- External repository links (releases, issues, contributing, security advisories, organization) are centralized in `app/site-config.ts`; do not hardcode GitHub URLs in components.
- Public copy and documentation are written in English.
- Screenshots in `public/dashboard/` must come from the Pontria application's built-in demonstration seed only. Never use captures from a real deployment or include credentials, hostnames, IP addresses, or personal data. Prefer compressed `.webp` files.
- When adding an engine logo in `public/logos/`, verify its source and license, and keep the attribution in [NOTICE](NOTICE).

## Pull requests

1. Create a short, focused branch.
2. Make the change and verify affected pages locally.
3. Run `pnpm typecheck` and `pnpm build`.
4. Describe the changed behavior, pages affected, and any visual changes with screenshots that contain no sensitive data.

Commits ideally follow the Conventional Commits format (`feat:`, `fix:`, `docs:`, `chore:`).

## Secrets and local data

Do not commit `.env`, secrets, keys, local build artifacts, or `.DS_Store` files. Configuration examples, if added later, belong in `.env.example`.

## Reporting a Vulnerability

Do not open a public issue for a vulnerability: follow [SECURITY.md](SECURITY.md).

## License

By contributing, you agree that your contribution will be published under the Apache License 2.0, in accordance with the [LICENSE](LICENSE) file.
