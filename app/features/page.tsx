import type { Metadata } from 'next'
import Link from 'next/link'

import { ZoomableImage } from '../docs/zoomable-image'

export const metadata: Metadata = {
  title: 'Features',
  description: 'Highly available PostgreSQL and Redis on your own servers, with direct connection endpoints, Docker deployments, backups and monitoring in one self-hosted console.',
}

const features = [
  {
    category: 'PostgreSQL HA',
    title: 'PostgreSQL 18 with Patroni and etcd',
    text: 'Create a three-member PostgreSQL cluster with TLS, pgBackRest backups, managed databases and roles, guarded SQL migrations and controlled switchover.',
    engines: ['PostgreSQL 18.7', 'Patroni 5.0.0', 'etcd 3.6.11', 'pgBackRest 2.60.2'],
    image: { src: '/dashboard/postgresql-detail.webp', alt: 'PostgreSQL cluster overview with replication policy, primary server, etcd quorum, members and lag' },
    bullets: [
      'Asynchronous, synchronous or strict synchronous replication policies.',
      'Observed Patroni roles, timeline, lag and etcd quorum.',
      'Databases, roles, grants, credential reveal and two-step rotation.',
      'Add a replica, rotate credentials or PKI, and retire or delete clusters.',
    ],
    href: '/docs/databases/postgresql',
    label: 'PostgreSQL HA guide',
  },
  {
    category: 'Redis HA',
    title: 'Redis 8 with Sentinel and TLS',
    text: 'Run Redis primary and replicas with three Sentinels, per-node TLS certificates, typed client ACLs, controlled failover and encrypted RDB backups.',
    engines: ['Redis 8.4.10', 'Redis Sentinel', 'OpenSSL'],
    image: { src: '/dashboard/redis-detail.webp', alt: 'Redis cluster overview with primary, Sentinel quorum, asynchronous replication warning and nodes' },
    bullets: [
      'TLS on data nodes, replication and Sentinels with a cluster CA.',
      'Separate admin, replica, Sentinel and client ACLs.',
      'Controlled SENTINEL FAILOVER and automatic old-primary reintegration.',
      'Typed ACL users, audited credential reveal and rotation.',
    ],
    href: '/docs/databases/redis',
    label: 'Redis HA guide',
  },
  {
    category: 'Connectivity',
    title: 'Direct endpoints with HAProxy and PgBouncer',
    text: 'Give your apps stable PostgreSQL write and read endpoints with HAProxy, add PgBouncer pooling for Prisma and pg clients, and connect Redis through native Sentinel discovery. Download the TLS authority and follow the generated connection guide.',
    engines: ['HAProxy 3.2.29', 'PgBouncer 1.26.2', 'Redis Sentinel'],
    image: { src: '/dashboard/access-detail.webp', alt: 'HAProxy access point details with connection addresses, TLS authority, connection guide and related exposures' },
    bullets: [
      'Role-aware write and read endpoints with /ready health probes.',
      'PgBouncer transaction or session mode with connection budget checks.',
      'TCP load balancer, Cloudflare LB and floating IP declarations.',
      'TLS authority download and generated client connection guides.',
    ],
    href: '/docs/connectivity/access-points',
    label: 'Connectivity guides',
  },
  {
    category: 'Operations',
    title: 'Backups, restores and alerts',
    text: 'Protect PostgreSQL with pgBackRest full and WAL backups, Redis with encrypted RDB snapshots, and the control plane with consistent SQLite backups. Test restores on isolated targets and get alerts by email.',
    engines: ['pgBackRest 2.60.2', 'Redis RDB', 'SQLite backup API', 'SMTP', 'Resend'],
    image: { src: '/dashboard/monitoring.webp', alt: 'Monitoring console with alert summary, severity filters and operational alerts' },
    bullets: [
      'Local, S3-compatible or dual-destination encrypted repositories.',
      'Isolated PostgreSQL PITR, Redis and SQLite restore drills.',
      'Metrics every 15 seconds, deduplicated alerts, snooze and history.',
      'Email notifications through self-hosted SMTP or Resend.',
    ],
    href: '/docs/operations/backups',
    label: 'Backups and monitoring guides',
  },
  {
    category: 'Infrastructure',
    title: 'Servers, SSH and Docker',
    text: 'Connect Linux hosts over OpenSSH without installing an agent. Verify host fingerprints, enable Docker Engine and Compose, rotate keys, and watch live CPU, memory and network usage.',
    engines: ['OpenSSH', 'SFTP', 'Docker Engine', 'Docker Compose'],
    image: { src: '/dashboard/server-detail.webp', alt: 'Pontria server details page with SSH connection, SFTP verification, Docker version and system facts' },
    bullets: [
      'Direct, private network, or verified bastion SSH routes.',
      'Automatic host key trust on first exchange or manual fingerprint pinning.',
      'Automatic Docker and Compose installation with root or passwordless sudo.',
      'Diagnostics, key rotation and controlled access removal.',
    ],
    href: '/docs/infrastructure/servers',
    label: 'Servers and SSH guide',
  },
  {
    category: 'Deployments',
    title: 'Reviewable Docker services',
    text: 'Deploy pinned open-source tools or your own stateless containers through immutable plans. Every deployment gets an isolated Compose project, a reserved port and encrypted secrets.',
    engines: ['Docker Compose', 'Uptime Kuma', 'Adminer', 'pgAdmin 4', 'pgweb', 'Gotify', 'Databasus'],
    image: { src: '/dashboard/deployment-detail.webp', alt: 'Pontria deployment details with state, declared configuration, SSH tunnel instructions and tool access' },
    bullets: [
      'Catalog tools pinned by tag and digest with license and source metadata.',
      'Typed variables, AES-256-GCM vault secrets and idempotent applies.',
      'Loopback by default with copy-ready SSH tunnel commands.',
      'Guarded removal, retained volumes, purge and audited deletion.',
    ],
    href: '/docs/infrastructure/deployments',
    label: 'Docker deployments guide',
  },
]

const workflow = [
  { step: '01', title: 'Plan', text: 'Every change produces an immutable plan with a fingerprint, expiration, diff and risks.' },
  { step: '02', title: 'Review', text: 'Preflight checks fresh observations, ports, generations and blocking prerequisites.' },
  { step: '03', title: 'Apply', text: 'The worker stages files privately over SFTP and executes typed actions under locks.' },
  { step: '04', title: 'Observe', text: 'Patroni, etcd, Redis and Sentinel state is observed continuously and recorded in an audit log.' },
]

export default function FeaturesPage() {
  return (
    <main id="content">
      <section className="shell page-hero">
        <span className="eyebrow">Features</span>
        <h1>Highly available PostgreSQL and Redis, with direct endpoints for your apps.</h1>
        <p>Pontria brings clusters, connection endpoints, servers, Docker services, backups and monitoring together in one self-hosted console built on proven open-source engines. Every change goes through a reviewed plan.</p>
        <div className="page-actions">
          <Link className="button primary" href="/docs/get-started/install">Install Pontria <span aria-hidden="true">→</span></Link>
          <Link className="button" href="/docs">Browse documentation <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="shell page-section" aria-label="Product capabilities">
        <div className="features-grid">
          {features.map((feature) => (
            <article key={feature.title} className="feature-card">
              <figure className="doc-figure page-shot">
                <ZoomableImage src={feature.image.src} alt={feature.image.alt} caption={feature.title} />
              </figure>
              <div className="feature-card-copy">
                <span className="eyebrow">{feature.category}</span>
                <h2>{feature.title}</h2>
                <p>{feature.text}</p>
                <div className="engine-strip">
                  {feature.engines.map((engine) => <span key={engine} className="engine-pill engine-pill-compact">{engine}</span>)}
                </div>
                <ul className="feature-card-list">
                  {feature.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                </ul>
                <Link className="feature-link" href={feature.href}>{feature.label} <span aria-hidden="true">→</span></Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="shell page-section">
        <div className="feature-copy">
          <span className="eyebrow">How it works</span>
          <h2>Plan, review, apply, observe.</h2>
          <p>Every change in Pontria follows the same safety model. The open-source engines keep running on your hosts even if the panel is stopped.</p>
        </div>
        <ol className="flow-grid">
          {workflow.map((item) => (
            <li key={item.step} className="flow-card">
              <span className="flow-step">{item.step}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
        <div className="page-actions">
          <Link className="button" href="/docs/core/plans-and-operations">Plans and operations in depth <span aria-hidden="true">→</span></Link>
          <Link className="button" href="/docs/core/open-source-stack">Open-source engine stack <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <section className="shell closing">
        <div>
          <h2>Run Pontria on your own server.</h2>
          <p>The web console, API and worker run together in a single container with one persistent volume.</p>
        </div>
        <Link className="button primary" href="/docs/get-started/install">View installation <span aria-hidden="true">→</span></Link>
      </section>
    </main>
  )
}
