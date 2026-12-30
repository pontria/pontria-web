import { DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page'
import type { Metadata } from 'next'
import Link from 'next/link'

import { APP_CONTRIBUTING_URL } from '../site-config'
import { getStartedPages } from './content/get-started'

export const metadata: Metadata = {
  title: 'Documentation',
  description: 'Deploy the Pontria control plane and operate PostgreSQL and Redis on your own servers.',
}

export default function Docs() {
  return (
    <DocsPage breadcrumb={{ enabled: false }} footer={{ enabled: false }} className="docs-content docs-home">
      <div className="docs-intro docs-intro-home">
        <DocsTitle>Pontria documentation</DocsTitle>
        <DocsDescription>
          Install the control plane on your infrastructure and operate PostgreSQL and Redis, from connection endpoints to backups and recovery.
        </DocsDescription>
      </div>

      <section id="get-started" className="docs-section">
        <div className="docs-section-heading">
          <h2>Deploy the control plane</h2>
          <p>Choose Docker Compose or Coolify. Review the <Link href="/docs/help/status">public alpha limitations</Link> before connecting important infrastructure.</p>
        </div>
        <div className="docs-start-grid">
          {getStartedPages.map((guide) => (
            <Link key={guide.slug} href={`/docs/get-started/${guide.slug}`} className="docs-start-card">
              <div className="docs-start-copy">
                <h3>{guide.title} <span aria-hidden="true">→</span></h3>
                <p>{guide.description}</p>
              </div>
            </Link>
          ))}
        </div>
        <p><a href={APP_CONTRIBUTING_URL}>Development and contributions on GitHub</a></p>
      </section>
    </DocsPage>
  )
}
