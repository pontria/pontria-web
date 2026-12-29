import type { DocPage } from './types'

export const connectivityPages: DocPage[] = [
  {
    slug: 'access-points',
    title: 'Access points: HAProxy and Sentinel',
    navTitle: 'Access points · HAProxy',
    description: 'Create role-aware PostgreSQL HAProxy endpoints, PgBouncer pools, native Redis Sentinel discovery, and private admin access.',
    engines: [
      { name: 'HAProxy 3.2.29', role: 'PostgreSQL write/read TCP proxy with role-aware health checks' },
      { name: 'PgBouncer 1.26.2', role: 'PostgreSQL connection pooling endpoint' },
      { name: 'Redis Sentinel', role: 'Native TLS master discovery for Redis clients' },
      { name: 'OpenSSL', role: 'Per-proxy TLS identity and client authority bundle' },
    ],
    image: { src: '/dashboard/access.webp', alt: 'Access points list showing HAProxy, PgBouncer and Sentinel endpoints with health and replica counts' },
    intro: [
      'Access points are the stable addresses your applications use to reach a cluster. Pontria deploys **HAProxy 3.2.29** for PostgreSQL write and read endpoints, **PgBouncer 1.26.2** for connection pooling, and a **Redis Sentinel native** endpoint that publishes TLS Sentinel addresses and the master set name.',
      'Each access point is a managed resource with its own replication placement, generation, plan, health probe, TLS authority, and connection guide.',
    ],
    sections: [
      {
        id: 'targets',
        title: 'Choose the right target',
        blocks: [
          {
            type: 'table',
            head: ['Target', 'Engine', 'Behavior', 'Use it for'],
            rows: [
              ['PostgreSQL · Write', 'HAProxy 3.2.29', 'Follows the Patroni primary. Closes connections to a server declared unavailable; clients reconnect after failover.', 'Applications with one address that read and write, or read-after-write consistency.'],
              ['PostgreSQL · Read', 'HAProxy 3.2.29', 'Sends connections to replicas whose lag stays under your threshold. Primary fallback is disabled by default.', 'Reports and read replicas. Enable fallback only with a read-only SQL role.'],
              ['PgBouncer pool', 'PgBouncer 1.26.2', 'Reuses PostgreSQL connections through an upstream HAProxy write endpoint.', 'Many application clients; Prisma in transaction mode with prepared statements.'],
              ['Redis · Native Sentinel', 'Redis Sentinel', 'Publishes TLS Sentinel endpoints and the master set name; clients discover the primary.', 'Redis clients with native Sentinel support.'],
              ['Private administration', 'Direct members', 'Publishes direct member endpoints for maintenance; roles can change after failover.', 'DBA and operator maintenance only.'],
            ],
          },
          {
            type: 'screenshot',
            src: '/dashboard/access.webp',
            alt: 'Access points page listing pg-prod-rw, pg-prod-pool and redis-prod-sentinel with status and replica health',
            caption: 'The list shows each access point kind, cluster, lifecycle, replica health, and management actions.',
          },
        ],
      },
      {
        id: 'create',
        title: 'Create an access point',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open Access points', text: 'Select **Access points** in the sidebar and click **New access point**.' },
              { title: 'Choose destination', text: 'Enter a lowercase identifier (2–63 chars, starts with a letter, letters/digits/hyphens), select an active cluster, and pick a target that matches its engine. For PgBouncer, choose an upstream HA write proxy or an external role-aware endpoint.' },
              { title: 'Set ports and routing', text: 'HAProxy write/read requires a client TLS port, a private HTTP health port, an optional `poolPort` for PgBouncer passthrough, a maximum replica lag in bytes, and whether read fallback to the primary is allowed. Ports must be free on every selected proxy server.' },
              { title: 'Select proxy servers', text: 'Pick hosts that can reach the cluster or upstream proxy on the private network. Using one proxy is a single point of failure; spread two or more proxies across distinct failure domains. A cluster member server can also host a proxy if ports are free.' },
              { title: 'Run the plan', text: 'Click **Preview plan**, inspect the fingerprint, placement, revisions, and prerequisites, then confirm and apply. The worker configures and validates the new revision, checks health, and only then activates it.' },
              { title: 'Download the TLS authority', text: 'Open the access point details and click **Download TLS authority**. Every proxy has its own TLS identity; generated identities expire after 30 days. Refresh the bundle and distribute it to clients after adding a proxy.' },
            ],
          },
          {
            type: 'callout',
            tone: 'tip',
            title: 'Health probe',
            text: 'Each proxy exposes `/ready` on its private HTTP health port. It returns `200` when HAProxy has an upstream whose role was confirmed via the Patroni API over TLS, and `503` when no upstream is eligible. The check runs on the proxy even if the Pontria panel is stopped. Restrict health and proxy ports with the private network firewall.',
          },
        ],
      },
      {
        id: 'connect',
        title: 'Connect PostgreSQL clients',
        blocks: [
          {
            type: 'screenshot',
            src: '/dashboard/access-detail.webp',
            alt: 'HAProxy access point details with connection addresses, download TLS authority button, connection guide and related exposures',
            caption: 'Access point details list replica addresses, health probe URLs, TLS authority download, connection guidance, exposures and management actions.',
          },
          {
            type: 'p',
            text: 'The connection guide provides a ready `psql` command using direct TLS negotiation. Requirements: libpq 17+ or a driver that advertises the ALPN `postgresql` protocol at TLS open, `sslmode=verify-full`, the access point CA, SCRAM authentication without channel binding (front and back TLS use distinct identities), and reconnection logic after failover.',
          },
          {
            type: 'code',
            code: 'psql "host=proxy-a.example.invalid,proxy-b.example.invalid port=15432,15432 \\\n  dbname=app user=app_role sslmode=verify-full \\\n  sslrootcert=/path/to/access-ca.pem sslnegotiation=direct channel_binding=disable"',
            caption: 'Example direct psql connection through two HAProxy write endpoints',
          },
          {
            type: 'list',
            items: [
              'HAProxy encrypts and verifies the client connection and the connection to the PostgreSQL server separately.',
              'On failover, existing connections to a marked-unavailable server are closed. The client must open a new connection; do not retry an ambiguous transaction blindly.',
              'For Redis, use the Sentinel addresses, cluster CA, Sentinel password, and client ACL credentials from the cluster or access point details. Verify TLS certificates on every node; never disable verification.',
            ],
          },
        ],
      },
      {
        id: 'management',
        title: 'Change placement, recover and remove',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Edit placement', text: '**Edit placement** creates a new revision plan. When replacing a proxy, Pontria configures and verifies the new proxy before removing the old one. If validation fails, the current revision stays in service; if reload starts and fails functional check, the worker re-enables the previous revision.' },
              { title: 'Prepare removal', text: 'Retirement and placement changes are blocked while active external exposures or dependent PgBouncer pools rely on the access point. Remove exposures first or migrate them to another proxy.' },
              { title: 'Repair uncertain state', text: 'If an operation result is uncertain, the worker inspects the remote lock, receipt, and active revision before any retry. Ports are released only once the proxy container is gone. Private SSH artifacts remain for recovery.' },
            ],
          },
          {
            type: 'callout',
            tone: 'warning',
            title: 'No Redis proxy',
            text: 'The Redis proxy is disabled in this version. Use the native Sentinel endpoint so election and discovery stay independent from the Pontria panel.',
          },
        ],
      },
    ],
  },
  {
    slug: 'pgbouncer',
    title: 'PgBouncer pools and chains',
    navTitle: 'PgBouncer pools and chains',
    description: 'Create HAProxy + PgBouncer chains, size connection budgets, and connect Prisma, pg, and psql clients with TLS and SCRAM.',
    engines: [
      { name: 'PgBouncer 1.26.2', role: 'PostgreSQL transaction/session connection pooler' },
      { name: 'HAProxy 3.2.29', role: 'Role-aware TLS passthrough upstream for the pool' },
      { name: 'PostgreSQL 18.7', role: 'Backend cluster and SCRAM credential source' },
    ],
    image: { src: '/dashboard/pgbouncer-detail.webp', alt: 'PgBouncer pool details with connection budget, upstream HAProxy, addresses and TLS authority' },
    intro: [
      'A **PgBouncer 1.26.2** pool targets PostgreSQL write traffic. It reuses PostgreSQL connections while a **HAProxy 3.2.29** write access point follows the Patroni primary through failovers. Clients connect to PgBouncer over mandatory TLS; the pool reaches PostgreSQL through a dedicated HAProxy TLS passthrough port.',
      'This page explains linked chain creation, pool sizing, health checks, client configuration, and recovery.',
    ],
    sections: [
      {
        id: 'chain',
        title: 'Create a HAProxy + PgBouncer chain',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open Access points', text: 'Select **Access points** and click **New HAProxy + PgBouncer chain**.' },
              { title: 'Name the chain and choose the cluster', text: 'Enter a chain prefix such as `postgres-app`. Pontria creates two linked drafts: `<prefix>-write` for HAProxy and `<prefix>-pool` for PgBouncer.' },
              { title: 'Set HAProxy ports and placement', text: 'Choose the HAProxy client port, health port, and proxy servers. HAProxy also exposes a dedicated passthrough TLS `poolPort` for PgBouncer. The HAProxy must be active before the pool is deployed.' },
              { title: 'Set PgBouncer ports, placement and pool limits', text: 'Choose the PgBouncer TLS port, health port, proxy servers, max clients, default pool size, reserve pool size, max prepared statements, and connection/query/wait/idle timeouts.' },
              { title: 'Deploy HAProxy first, then the pool', text: 'Preview and apply the HAProxy plan, then preview and apply the PgBouncer plan. A pool removal or placement change is refused while its HAProxy has dependencies. Using the external HA upstream option requires a `roleAware=true` endpoint and rejects known cluster member addresses.' },
            ],
          },
          {
            type: 'screenshot',
            src: '/dashboard/pgbouncer-detail.webp',
            alt: 'PgBouncer details showing upstream HAProxy, connection budget calculation, connection addresses and management actions',
            caption: 'The pool page shows upstream health, connection budget breakdown, addresses, TLS authority and a connection guide.',
          },
        ],
      },
      {
        id: 'pooling',
        title: 'Choose pool mode and size the budget',
        blocks: [
          {
            type: 'table',
            head: ['Setting', 'Meaning', 'Advice'],
            rows: [
              ['`poolMode`', 'When a PostgreSQL connection returns to the pool.', '`transaction` is required for Prisma Client. Use `session` for temporary tables and session-level settings.'],
              ['`maxClientConn`', 'Maximum application connections per PgBouncer process.', 'Keep below what the backend budget can serve.'],
              ['`defaultPoolSize` / `reservePoolSize`', 'PostgreSQL connections per database/role pair, plus extra connections on demand.', 'Budget is calculated across all PgBouncer replicas of the cluster.'],
              ['`maxPreparedStatements`', 'Number of prepared statements tracked by PgBouncer.', 'Keep above 0 for Prisma in transaction mode.'],
              ['Timeouts', 'Server connect, query, pool wait, and idle-in-transaction timeouts.', 'Zero disables a limit where allowed.'],
            ],
          },
          {
            type: 'callout',
            tone: 'note',
            title: 'Connection budget formula',
            text: 'Budget = mapped databases (application databases + `ha_health`) × roles × (`defaultPoolSize` + `reservePoolSize`) across all PgBouncer replicas, plus 10 reserved connections for admin/replication, plus direct reserve `max(4, 2 × databases)`. An insufficient budget blocks the plan and shows the breakdown. The pool page shows remaining connections out of `max_connections`.',
          },
          {
            type: 'list',
            items: [
              'TLS is mandatory on the client side and `auth_type` is `scram-sha-256`.',
              'The `auth_file` stores SCRAM verifiers for application roles and a dedicated `ha_health` role, never clear-text passwords. Roles are provisioned in PostgreSQL with the same verifier.',
              'The `ha_health` database and role are limited to that database and pool `SHOW` commands; no `public` access is granted to application databases.',
              'Health endpoint `/ready` returns `200` only if `SELECT 1` crosses the pool to the dedicated database and `SHOW POOLS`/`SHOW STATS` is allowed for the health role.',
            ],
          },
        ],
      },
      {
        id: 'clients',
        title: 'Connect clients',
        blocks: [
          {
            type: 'list',
            items: [
              '**Prisma Client 7.10.1**: use the pooled URL with `sslmode=verify-full`, the pool CA, transaction mode, and `max_prepared_statements > 0`. The `pgbouncer=true` parameter is no longer required starting with PgBouncer 1.21. Migrations must use the direct HAProxy write endpoint without pool via `DIRECT_URL` in `prisma.config.ts`. Do not replay an ambiguous transaction after failover.',
              '**pg 8.23.1**: named prepared statements work in transaction mode with `max_prepared_statements`. Temporary tables and persistent `SET application_name` require session mode.',
              '**psql / libpq**: standard TLS negotiation works with PgBouncer. Use `sslmode=verify-full` and the pool CA. Administrative tasks and migrations go through the direct HAProxy client port.',
              '**External upstream**: must be a load balancer/HA endpoint that discovers the primary and verifies failover; static member addresses are rejected.',
            ],
          },
          {
            type: 'callout',
            tone: 'tip',
            title: 'Apply updates safely',
            text: 'Pool setting updates use a controlled SIGHUP and roll back to the previous revision if the functional check fails. Pool operations never modify PostgreSQL, etcd, their configuration, or data volumes.',
          },
        ],
      },
    ],
  },
  {
    slug: 'exposures',
    title: 'Exposures and external load balancers',
    description: 'Declare TCP load balancers, Cloudflare LB hostnames, and floating IPs in front of Pontria access points.',
    engines: [
      { name: 'HAProxy 3.2.29', role: 'Backend access point replicas' },
      { name: 'PgBouncer 1.26.2', role: 'Optional pooled backend access point' },
    ],
    image: { src: '/dashboard/exposures.webp', alt: 'Exposures page listing declared external access addresses and their verification status' },
    intro: [
      'Exposures declare the address your applications use to reach an access point through infrastructure you manage: an existing TCP load balancer, a Cloudflare load balancer, or a floating IP. Backends are always Pontria proxy replicas, never database data nodes.',
      'Pontria records the entry address, exports a checklist and client guide, tracks verification, and coordinates placement changes with manual load balancer updates.',
    ],
    sections: [
      {
        id: 'types',
        title: 'Choose an exposure type',
        blocks: [
          {
            type: 'table',
            head: ['Type', 'What Pontria records', 'What you configure'],
            rows: [
              ['Existing TCP load balancer (`tcp_lb`)', 'Entry DNS name or IP, exposed port, TLS passthrough or termination, optional floating IP notes, health interval.', 'The load balancer and its backend list of proxy replicas, firewall rules, and health checks.'],
              ['Cloudflare LB (`dns_lb`)', 'Cloudflare LB hostname and exposed port, recorded as a declaration only.', 'The Cloudflare LB, origins pointing to proxies, and health checks. Automatic provisioning through the Cloudflare API is not offered in this alpha.'],
              ['Floating IP (`vip`)', 'Floating IP address, port, and notes on how the address moves (ARP, provider API).', 'L2/ARP/NDP or provider failover. Keepalived/VRRP automation is not enabled in this version.'],
            ],
          },
          {
            type: 'screenshot',
            src: '/dashboard/exposures.webp',
            alt: 'Exposures list with hostname, type, status and actions',
            caption: 'Exposures remain `configured` or unverified until a probe or approved client verifies the path.',
          },
        ],
      },
      {
        id: 'declare',
        title: 'Declare external access',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Create an active proxy first', text: 'Open an access point such as `pg-prod-rw` and ensure it has replicas with traffic and health ports. Exposures cannot point at data nodes.' },
              { title: 'Open Exposures', text: 'Select **Exposures** and click **Declare access**.' },
              { title: 'Choose the proxy access point', text: 'Select the proxy access point that should receive external connections. For read/write access choose the Write gateway such as `pg-prod-rw`.' },
              { title: 'Enter the address and port', text: 'Pick the exposure type and enter the entry address applications will use (DNS name or IP for `tcp_lb`, hostname for `dns_lb`, optional floating IP for `vip`) and the exposed port. The proxies of the access point listen on their own traffic port.' },
              { title: 'Choose TLS behavior', text: '**Passthrough (recommended)** forwards TLS so the proxy presents its certificate; **TLS termination** means the load balancer presents its own certificate. Keep the client CA matching the chosen mode.' },
              { title: 'Configure health guidance', text: 'Pontria provides health path (`/ready`), expected status, port, and interval (for example 10 s) as instructions to copy to your load balancer. Pontria does not configure your load balancer automatically.' },
              { title: 'Create and configure the load balancer', text: 'Click **Create exposure**, then configure your TCP LB, Cloudflare LB, or floating IP to send new connections to every listed destination proxy traffic port and run health checks against `/ready` on the health port.' },
              { title: 'Verify the connection', text: 'Run a client test through the external address. Then click **Verify connection** in the exposure details so the status changes from `configured` to verified. Use **Show guide** for firewall and verification steps.' },
            ],
          },
          {
            type: 'screenshot',
            src: '/dashboard/exposure-detail.webp',
            alt: 'Exposure details showing external access route, address, TLS mode, destination proxies with health probes, and verification controls',
            caption: 'Exposure details show the route Application → external address → proxy → cluster, destination proxies, health probes, verification, and retirement.',
          },
        ],
      },
      {
        id: 'placement',
        title: 'Placement changes and manual LB confirmation',
        blocks: [
          {
            type: 'p',
            text: 'If you move or replace an access point while a manual load balancer exposure is active, Pontria generates a `confirmManualLb` step. The operation moves to `waiting_operator` and the old backend stays in service.',
          },
          {
            type: 'steps',
            items: [
              { title: 'Add new backends', text: 'Inspect the new proxy addresses from the access point or operation, then register them in your external load balancer.' },
              { title: 'Verify traffic', text: 'Confirm that clients reach the new proxies through the load balancer and health checks pass.' },
              { title: 'Remove old backends', text: 'Remove old proxies from the load balancer, then click **Confirm backend removal** in the exposure details.' },
              { title: 'Resume the operation', text: 'Resume the operation from the access point or operation panel. The worker drains the old proxy only after every active manual LB exposure confirms removal for that operation ID.' },
            ],
          },
          {
            type: 'callout',
            tone: 'note',
            title: 'Cloudflare LB is declarative in this alpha',
            text: 'Pontria records the Cloudflare LB hostname and exposed port and provides origin and health-check guidance. It does not call the Cloudflare API to create or update the load balancer yet; configure the load balancer in Cloudflare yourself.',
          },
        ],
      },
      {
        id: 'retire',
        title: 'Retire an exposure',
        blocks: [
          {
            type: 'p',
            text: 'Retiring archives the exposure in Pontria and sets it to `retired`; no external provider resource is deleted. Remove the backend configuration from your load balancer or provider first. After a worker outage, inspect the operation, the backends registered in the load balancer, and the exposure state before resuming.',
          },
        ],
      },
    ],
  },
]
