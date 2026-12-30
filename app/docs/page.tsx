import { DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { RELEASE_VERSION } from '../site-config'
import { categories, pageHref } from './content'

export const metadata: Metadata = {
  title: 'Documentation',
  description: 'Install Pontria and learn every screen step by step: servers, Docker, PostgreSQL with Patroni and etcd, Redis with Sentinel, HAProxy, PgBouncer, pgBackRest, backups, monitoring, and administration.',
}

const engines = [
  'PostgreSQL 18',
  'Patroni',
  'etcd',
  'Redis 8',
  'Sentinel',
  'HAProxy',
  'PgBouncer',
  'pgBackRest',
  'Docker Engine',
  'OpenSSH',
  'Hono',
  'SQLite',
]

const starts = categories[0].pages

export default function Docs() {
  return (
    <DocsPage breadcrumb={{ enabled: false }} footer={{ enabled: false }} className="docs-content docs-home">
      <div className="docs-intro docs-intro-home">
        <span className="eyebrow">Pontria documentation</span>
        <DocsTitle>Run your own infrastructure, step by step.</DocsTitle>
        <DocsDescription>
          Complete tutorials with screenshots for every screen in the Pontria console. See which open-source engine powers each feature and how to operate it safely on your own Linux servers.
        </DocsDescription>
        <div className="docs-home-actions">
          <Link className="button primary" href="/docs/get-started/install">Install Pontria <span aria-hidden="true">→</span></Link>
          <Link className="button" href="/docs/core/open-source-stack">Open-source engine stack <span aria-hidden="true">→</span></Link>
        </div>
        <div className="docs-home-meta">
          <span>{categories.length} sections</span>
          <span>{categories.reduce((total, category) => total + category.pages.length, 0)} guides</span>
          <span>Updated for {RELEASE_VERSION}</span>
        </div>
      </div>

      <section id="start" className="docs-section">
        <div className="docs-section-heading">
          <h2>Start here</h2>
          <p>Choose an installation method, then connect a host and deploy your first service.</p>
        </div>
        <div className="docs-start-grid">
          {starts.map((guide) => (
            <Link key={guide.slug} href={pageHref('get-started', guide.slug)} className="docs-start-card">
              {guide.image && (
                <div className="docs-start-media">
                  <Image src={guide.image.src} alt={guide.image.alt} width={1440} height={920} unoptimized />
                </div>
              )}
              <div className="docs-start-copy">
                <h3>{guide.title} <span aria-hidden="true">→</span></h3>
                <p>{guide.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="engines" className="docs-section">
        <div className="docs-section-heading">
          <h2>Open-source engines under the hood</h2>
          <p>Pontria orchestrates proven open-source engines on your hosts. Each guide names the engines it uses, with versions and licenses.</p>
        </div>
        <div className="engine-strip engine-strip-home">
          {engines.map((engine) => <span key={engine} className="engine-pill">{engine}</span>)}
        </div>
        <Link className="docs-inline-link" href="/docs/core/open-source-stack">See every engine, role, and license <span aria-hidden="true">→</span></Link>
      </section>

      <section id="browse" className="docs-section">
        <div className="docs-section-heading">
          <h2>Browse by category</h2>
          <p>Every screen and workflow in the Pontria application is covered with steps and screenshots.</p>
        </div>
        <div className="docs-category-grid">
          {categories.map((category) => (
            <article key={category.id} id={category.id} className="docs-category-card">
              <div className="docs-category-head">
                <h3>{category.title}</h3>
                <span>{category.pages.length}</span>
              </div>
              <p>{category.description}</p>
              <ul>
                {category.pages.map((page) => (
                  <li key={page.slug}>
                    <Link href={pageHref(category.id, page.slug)}>
                      <span>{page.navTitle ?? page.title}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </DocsPage>
  )
}
