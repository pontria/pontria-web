import type { Metadata } from 'next'
import Link from 'next/link'

import { APP_REPO_URL, APP_SECURITY_URL } from '../site-config'

export const metadata: Metadata = {
  title: 'Security',
  description: 'How to report a vulnerability, supported Pontria versions, security scope, operational best practices and known alpha limitations.',
}

const scope = [
  'Authentication, sessions, role-based access control and administrative actions.',
  'Generation, storage and disclosure of secrets (SSH keys, database credentials, backup secrets).',
  'Remote execution over OpenSSH and SFTP, host key verification and command injection.',
  'Deployment isolation, volume cleanup and deletion capabilities.',
  'Validation of contracts, generated Compose files and backup or restore operations.',
  'Pinned npm dependencies and Docker images.',
]

const practices = [
  'Expose the panel behind HTTPS and a trusted reverse proxy; never publish the API over plain HTTP on the internet.',
  'Generate distinct random secrets for BETTER_AUTH_SECRET and HA_MASTER_KEY, and keep the master key separate from /data backups.',
  'Remove HA_BOOTSTRAP_TOKEN from the environment after the first installation.',
  'Use a dedicated SSH account and distinct panel identities per environment; keep an independent emergency access path to servers.',
  'Reserve destructive operations such as volume purge and full cluster deletion for test environments until the version is stabilized.',
  'Keep the container image and dependencies up to date; release notes identify security fixes.',
]

export default function SecurityPage() {
  return (
    <main id="content">
      <section className="shell page-hero">
        <span className="eyebrow">Security</span>
        <h1>Security at Pontria.</h1>
        <p>Pontria is alpha software that handles SSH access, cluster credentials and infrastructure operations. Use caution before any sensitive deployment, and report vulnerabilities privately.</p>
        <div className="page-actions">
          <a className="button primary" href={APP_SECURITY_URL} target="_blank" rel="noreferrer">GitHub Security Advisories <span aria-hidden="true">↗</span></a>
          <Link className="button" href="/docs/help/status">Alpha status <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="shell page-section">
        <div className="security-grid">
          <article className="security-card">
            <span className="eyebrow">Supported versions</span>
            <h2>Security updates</h2>
            <div className="doc-table-wrap">
              <table className="doc-table security-table">
                <thead>
                  <tr><th>Version</th><th>Security support</th></tr>
                </thead>
                <tbody>
                  <tr><td><code className="inline-code">0.1.x</code> (alpha)</td><td>Fixes while the branch is maintained</td></tr>
                </tbody>
              </table>
            </div>
            <p className="security-note">Security fixes are recorded in GitHub releases.</p>
          </article>

          <article className="security-card">
            <span className="eyebrow">Reporting</span>
            <h2>Report a vulnerability</h2>
            <p>Do not open a public issue for a security report. Use GitHub Security Advisories, &ldquo;Security&rdquo; → &ldquo;Report a vulnerability&rdquo;, or contact the maintainers privately.</p>
            <p>Include the affected version and environment (browser, Docker, target hosts), the attack scenario and impact, minimal reproduction steps, and any evidence or logs scrubbed of secrets.</p>
            <p>Reports are handled confidentially. A fix and a release note are published as soon as possible.</p>
            <a className="feature-link" href={APP_REPO_URL} target="_blank" rel="noreferrer">Open GitHub <span aria-hidden="true">↗</span></a>
          </article>
        </div>
      </section>

      <section className="shell page-section">
        <div className="security-grid">
          <article className="security-card">
            <span className="eyebrow">Scope</span>
            <h2>What is in scope</h2>
            <ul className="release-list">
              {scope.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </article>

          <article className="security-card">
            <span className="eyebrow">Operations</span>
            <h2>Operational best practices</h2>
            <ul className="release-list">
              {practices.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </article>
        </div>
      </section>

      <section className="shell page-section">
        <article className="security-card security-limits">
          <span className="eyebrow">Alpha limitations</span>
          <h2>Known security limitations</h2>
          <ul className="release-list">
            <li>No external security audit has been performed on this alpha.</li>
            <li>Authentication rate limiting is stored in memory and resets when the instance restarts.</li>
            <li>The public alpha is not certified for critical production workloads; validate backups, restores and failover drills in your environment.</li>
          </ul>
          <div className="page-actions">
            <Link className="button" href="/docs/help/status">Status and limitations <span aria-hidden="true">→</span></Link>
            <Link className="button" href="/docs/operations/lifecycle">Lifecycle and recovery <span aria-hidden="true">→</span></Link>
          </div>
        </article>
      </section>
    </main>
  )
}
