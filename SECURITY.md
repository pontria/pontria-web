# Security

Pontria Web is the public website and documentation for [Pontria](https://github.com/pontria/pontria), an open-source project in public alpha. This website is a static Next.js site with no authentication, user accounts, or persistent data.

## Supported Versions

The `main` branch is the supported source for the website and documentation. Security fixes are applied directly to `main` and reflected on the next deployment.

## Reporting a Vulnerability

Please do **not** open a public issue to report a vulnerability.

- For issues in this website repository (content injection, dependency vulnerabilities, exposed secrets, or broken safety guidance), use this repository's **GitHub Security Advisories** ("Security" → "Report a vulnerability") or contact the maintainers privately.
- For vulnerabilities in the Pontria application, use the [Pontria application security advisories](https://github.com/pontria/pontria/security/advisories/new) and follow the [Pontria SECURITY.md](https://github.com/pontria/pontria/blob/main/SECURITY.md).

Include if possible:

- the affected page, commit, or version;
- a description of the attack scenario and its impact;
- minimal reproduction steps;
- any useful evidence or logs, **redacted of all secrets**.

Reports are handled confidentially. A fix is published as soon as possible.

## Scope

Particularly in scope:

- website code, server routes, and search endpoint behavior;
- content that could mislead users into unsafe deployment or credential practices, such as leaking secrets in examples or screenshots;
- dependency and supply-chain issues in the site build;
- repository configuration and GitHub workflows.

## Handling Sensitive Content

- The screenshots under `public/dashboard/` use the Pontria demonstration seed only and must never contain real infrastructure, credentials, hostnames, or personal data.
- Never paste real secrets, keys, tokens, or production configuration into documentation, examples, screenshots, or issues.
