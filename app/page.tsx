import Image from 'next/image'
import Link from 'next/link'

const screenshots = {
  overview: { id: 'overview', label: 'Overview', alt: 'Pontria overview with resource counts, cluster health, and recent activity' },
  postgresql: { id: 'postgresql', label: 'PostgreSQL', alt: 'Pontria PostgreSQL HA cluster list and health' },
  redis: { id: 'redis', label: 'Redis', alt: 'Pontria Redis Sentinel cluster list and health' },
  access: { id: 'access', label: 'Access points', alt: 'Pontria access points list with a PostgreSQL write endpoint, a PgBouncer pool and Redis Sentinel access' },
  accessDetail: { id: 'access-detail', label: 'Access point details', alt: 'Pontria access point details with connection addresses, TLS authority and connection guide' },
  backups: { id: 'backups', label: 'Backups', alt: 'Pontria backup policies and recent runs' },
  monitoring: { id: 'monitoring', label: 'Monitoring', alt: 'Pontria monitoring console with operational alerts' },
  servers: { id: 'servers', label: 'Servers', alt: 'Pontria server inventory with SSH and Docker status' },
  deployments: { id: 'deployments', label: 'Deployments', alt: 'Pontria Docker deployments and their status' },
}

const features = [
  {
    category: 'Databases',
    title: 'PostgreSQL and Redis clusters that stay up.',
    detail: 'Launch PostgreSQL 18 with Patroni and etcd, or Redis 8 with Sentinel and TLS. Pontria configures replication, quorum, certificates and failover for you, then keeps the state of every cluster visible in one view.',
    views: [
      { image: screenshots.postgresql, title: 'PostgreSQL HA', detail: 'See the primary, replicas, replication mode, lag and etcd quorum at a glance.' },
      { image: screenshots.redis, title: 'Redis HA', detail: 'Review primary, replicas and Sentinel quorum before a planned failover.' },
    ],
    link: '/docs/databases/postgresql',
    label: 'Explore database operations',
  },
  {
    category: 'Connectivity',
    title: 'Direct endpoints for your apps.',
    detail: 'Publish stable write and read endpoints through HAProxy, pool connections with PgBouncer, and connect Redis through Sentinel discovery. Copy the connection addresses and TLS authority from the console without assembling proxies by hand.',
    views: [
      { image: screenshots.access, title: 'Access points', detail: 'See your PostgreSQL write endpoints, PgBouncer pools and Redis Sentinel access in one list.' },
      { image: screenshots.accessDetail, title: 'Connection details', detail: 'Copy connection addresses, download the TLS authority and follow a generated connection guide.' },
    ],
    link: '/docs/connectivity/access-points',
    label: 'Explore connectivity guides',
  },
  {
    category: 'Operations',
    title: 'Backups and alerts you can verify.',
    detail: 'Protect data with pgBackRest, Redis RDB and SQLite backups, test restores on isolated targets, and track alerts and email notifications.',
    views: [
      { image: screenshots.backups, title: 'Backups and restores', detail: 'Check pgBackRest runs, WAL archives and isolated PostgreSQL PITR drills.' },
      { image: screenshots.monitoring, title: 'Monitoring and alerts', detail: 'Track issues by severity and see which alerts still need attention.' },
    ],
    link: '/docs/operations/backups',
    label: 'Explore backups and monitoring',
  },
  {
    category: 'Infrastructure',
    title: 'Runs on your own Linux servers.',
    detail: 'Connect hosts over OpenSSH without installing an agent, and deploy pinned tools or your own containers through reviewed plans. Servers and services stay visible next to the databases they host.',
    views: [
      { image: screenshots.servers, title: 'Server inventory', detail: 'Check SSH connectivity, Docker readiness and host diagnostics in one list.' },
      { image: screenshots.deployments, title: 'Docker deployments', detail: 'Deploy pinned tools such as Uptime Kuma, Adminer or pgAdmin 4, with private access through an SSH tunnel.' },
    ],
    link: '/docs/infrastructure/deployments',
    label: 'Manage servers and services',
  },
]

const engines = [
  { name: 'PostgreSQL 18', logo: '/logos/postgresql.svg' },
  { name: 'Patroni', logo: '/logos/patroni.svg' },
  { name: 'etcd', logo: '/logos/etcd.svg' },
  { name: 'Redis 8', logo: '/logos/redis.svg' },
  { name: 'Sentinel', logo: '/logos/redis.svg' },
  { name: 'HAProxy', logo: '/logos/haproxy.svg' },
  { name: 'PgBouncer', logo: '/logos/pgbouncer.svg' },
  { name: 'pgBackRest', logo: '/logos/pgbackrest.svg' },
  { name: 'Docker', logo: '/logos/docker.svg' },
  { name: 'OpenSSH', logo: '/logos/openssh.png' },
]

export default function Home() {
  return (
    <main id="content">
      <section className="shell hero">
        <div className="hero-intro">
          <Link className="eyebrow" href="/docs/help/status"><span className="status-dot" /> Open source · Public alpha</Link>
          <h1>Highly available PostgreSQL and Redis, ready for your apps.</h1>
          <p className="hero-description">Pontria runs PostgreSQL and Redis clusters on your own servers and gives your apps direct connection endpoints. Manage hosts, Docker services, HAProxy, PgBouncer, TLS, backups and failover from one console.</p>
          <Link className="button primary hero-cta" href="/docs/get-started/install">Install Pontria <span aria-hidden="true">→</span></Link>
        </div>
        <figure className="product-showcase">
          <figcaption className="sr-only">Pontria Demo</figcaption>
          <Image
            src={'/dashboard/' + screenshots.overview.id + '.webp'}
            alt={screenshots.overview.alt}
            width={1440}
            height={920}
            preload
            unoptimized
          />
        </figure>
      </section>

      <div id="capabilities" className="shell capabilities">
        {features.map((feature) => (
          <section key={feature.category} className="feature-story">
            <div className="feature-copy">
              <span className="eyebrow">{feature.category}</span>
              <h2>{feature.title}</h2>
              <p>{feature.detail}</p>
            </div>
            <div className="feature-grid">
              {feature.views.map((view) => (
                <article key={view.image.id} className="feature-preview">
                  <div className="feature-preview-copy">
                    <h3>{view.title}</h3>
                    <p>{view.detail}</p>
                  </div>
                  <Image
                    src={'/dashboard/' + view.image.id + '.webp'}
                    alt={view.image.alt}
                    width={1440}
                    height={920}
                    unoptimized
                  />
                </article>
              ))}
            </div>
            <Link className="feature-link" href={feature.link}>{feature.label} <span aria-hidden="true">→</span></Link>
          </section>
        ))}
        <section className="feature-story engine-story">
          <div className="feature-copy">
            <span className="eyebrow">Open source engines</span>
            <h2>Built on proven open-source engines.</h2>
            <p>Pontria orchestrates the projects you already trust, from Patroni and etcd to HAProxy, PgBouncer and pgBackRest. The engines keep running on your hosts even if the panel is stopped, and every one is named in the documentation.</p>
          </div>
          <div className="engine-strip engine-strip-home">
            {engines.map((engine) => (
              <span key={engine.name} className="engine-pill">
                <Image className="engine-logo" src={engine.logo} alt="" width={24} height={24} unoptimized />
                {engine.name}
              </span>
            ))}
          </div>
          <Link className="feature-link" href="/docs/core/open-source-stack">See the full open-source stack <span aria-hidden="true">→</span></Link>
        </section>
      </div>
      <section className="shell closing">
        <div><h2>Run Pontria on your own server.</h2><p>The web console, API, and worker run together in a single container.</p></div>
        <Link className="button primary" href="/docs/get-started/install">View installation <span aria-hidden="true">→</span></Link>
      </section>
    </main>
  )
}
