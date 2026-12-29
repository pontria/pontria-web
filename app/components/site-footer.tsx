import Image from 'next/image'
import Link from 'next/link'

import {
  APP_CONTRIBUTING_URL,
  APP_ISSUES_URL,
  APP_RELEASES_URL,
  APP_REPO_URL,
  GITHUB_ORG_URL,
  RELEASE_VERSION,
  SITE_REPO_URL,
} from '../site-config'

const columns = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '/features' },
      { label: 'Install Pontria', href: '/docs/get-started/install' },
      { label: 'Open-source stack', href: '/docs/core/open-source-stack' },
      { label: 'Changelog', href: APP_RELEASES_URL, external: true },
      { label: 'Status & limitations', href: '/docs/help/status' },
    ],
  },
  {
    title: 'Documentation',
    links: [
      { label: 'Documentation home', href: '/docs' },
      { label: 'Connect a server', href: '/docs/get-started/first-server' },
      { label: 'PostgreSQL HA', href: '/docs/databases/postgresql' },
      { label: 'Redis HA', href: '/docs/databases/redis' },
      { label: 'Backups', href: '/docs/operations/backups' },
      { label: 'Monitoring & alerts', href: '/docs/operations/monitoring' },
      { label: 'Troubleshooting', href: '/docs/help/troubleshooting' },
    ],
  },
  {
    title: 'Open source',
    links: [
      { label: 'Engines & licenses', href: '/docs/core/open-source-stack' },
      { label: 'Security', href: '/security' },
      { label: 'GitHub', href: APP_REPO_URL, external: true },
      { label: 'Report an issue', href: APP_ISSUES_URL, external: true },
      { label: 'Contributing', href: APP_CONTRIBUTING_URL, external: true },
      { label: 'Pontria organization', href: GITHUB_ORG_URL, external: true },
      { label: 'Website source', href: SITE_REPO_URL, external: true },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell-wide footer-main">
        <div className="footer-brand-col">
          <Link className="brand" href="/">
            <Image src="/pontria.svg" alt="" width={26} height={26} /> Pontria
          </Link>
          <p>Self-hosted control plane for highly available PostgreSQL and Redis, with direct connection endpoints for your apps.</p>
          <Link className="footer-status" href="/docs/help/status">
            <span className="status-dot" aria-hidden="true" /> Public alpha · v{RELEASE_VERSION}
          </Link>
        </div>

        {columns.map((column) => (
          <nav key={column.title} className="footer-col" aria-label={column.title}>
            <h2>{column.title}</h2>
            {column.links.map((link) =>
              'external' in link && link.external ? (
                <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
                  {link.label} <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <Link key={link.label} href={link.href}>{link.label}</Link>
              ),
            )}
          </nav>
        ))}
      </div>

      <div className="shell-wide footer-bottom">
        <span>© 2026 Pontria</span>
        <span>Apache License 2.0</span>
        <span>Built on open-source engines</span>
        <a href="#content">Back to top ↑</a>
      </div>
    </footer>
  )
}
