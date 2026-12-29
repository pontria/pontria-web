import type { DocPage } from './types'

export const corePages: DocPage[] = [
  {
    slug: 'console-tour',
    title: 'Console tour',
    description: 'Understand the sidebar, overview dashboard, alerts, recent activity, and the plan-driven workflow shared by every screen.',
    image: { src: '/dashboard/overview.webp', alt: 'Pontria overview dashboard with resource counters, cluster health, alerts and recent activity' },
    intro: [
      'The Pontria console is organized around one workspace and a consistent workflow: inspect observed state, prepare a plan, review the diff and risks, confirm, then follow the operation until it completes.',
      'This tour explains what each area of the sidebar does and where to find the controls described in the tutorial pages.',
    ],
    sections: [
      {
        id: 'sidebar',
        title: 'Sidebar navigation',
        blocks: [
          {
            type: 'table',
            head: ['Group', 'Screen', 'What you do there'],
            rows: [
              ['—', 'Overview', 'See resource counters, HA cluster health, open alerts, access points, and recent operations. Quick actions add a server or deploy a service.'],
              ['Infrastructure', 'Servers', 'Register Linux hosts, verify SSH, run diagnostics, install Docker/Compose, rotate keys, and inspect live usage.'],
              ['Infrastructure', 'Networks', 'Declare private CIDRs, their type (`existing` or `overlay`), and allowed endpoints.'],
              ['Data', 'PostgreSQL HA', 'Create and operate PostgreSQL 18 clusters with Patroni and etcd, databases, roles, grants, configuration, and maintenance.'],
              ['Data', 'Redis HA', 'Create and operate Redis 8 clusters with Sentinel TLS, ACLs, failover, configuration, and maintenance.'],
              ['Connectivity', 'Access points', 'Run HAProxy write/read endpoints, PgBouncer pools, native Sentinel discovery, or private admin access.'],
              ['Connectivity', 'Exposures', 'Declare external TCP load balancers, Cloudflare LB hostnames, or floating IPs in front of access points.'],
              ['Operations', 'Deployments', 'Deploy catalog or custom Docker services through reviewed plans, open tools over SSH tunnels, and manage retained volumes.'],
              ['Operations', 'Backups', 'Configure pgBackRest, Redis RDB, and SQLite control-plane backups, run restores on isolated targets, and inspect manifests.'],
              ['Operations', 'Monitoring', 'Review alerts and metric history, acknowledge or snooze incidents, and check worker heartbeat.'],
              ['Operations', 'Import', 'Scan existing containers and volumes on a host in read-only mode without adopting anything.'],
              ['Administration', 'Settings', 'Change workspace name and interface language, configure S3 backup storage and email alert delivery.'],
              ['Administration', 'Users', 'Invite members and assign Administrator, Operator, or Viewer roles (administrators only).'],
              ['Account', 'My profile', 'Update your own display name, email, and password.'],
            ],
          },
        ],
      },
      {
        id: 'overview',
        title: 'Read the Overview dashboard',
        blocks: [
          {
            type: 'screenshot',
            src: '/dashboard/overview.webp',
            alt: 'Overview page with counters for servers, PostgreSQL HA, Redis HA, access points and open alerts',
            caption: 'Overview aggregates counters, cluster observations, alerts, access points, and the latest operations.',
          },
          {
            type: 'list',
            items: [
              '**Server count and verified SSH**: shows how many hosts are registered versus verified.',
              '**PostgreSQL HA / Redis HA**: counts healthy clusters against the total.',
              '**Access points and exposures**: shows declared access points and exposures.',
              '**Open alerts**: links directly to **Monitoring** and flags items needing review.',
              '**HA clusters**: observed health, generation drift, and last report for every PostgreSQL and Redis cluster. A stale observation is never displayed as healthy.',
              '**Recent activity**: the latest operations, their state, and links to the affected resource.',
            ],
          },
          {
            type: 'callout',
            tone: 'note',
            title: 'Health comes from observations, not assumptions',
            text: 'Patroni REST, etcd, Redis `ROLE`, and Sentinel are queried periodically by the worker. A report older than 60 seconds forces health to unknown and raises `health_stale` instead of showing a false green state.',
          },
        ],
      },
      {
        id: 'workflow',
        title: 'The plan → operation pattern',
        blocks: [
          {
            type: 'p',
            text: 'Every mutation — creating a cluster, deploying a container, scaling an access point, rotating credentials, or removing a resource — follows the same safety model. You always see what will change before anything is applied, and every step is tracked after confirmation.',
          },
          {
            type: 'steps',
            items: [
              { title: 'Choose an action', text: 'Open a resource and select an action such as **New server**, **Deploy**, **New PostgreSQL HA cluster**, **Prepare removal**, or **Preview plan**.' },
              { title: 'Review the plan', text: 'Inspect the SHA-256 fingerprint, target generation, diff, risks, expiration, and blocking prerequisites. A blocked plan cannot be applied.' },
              { title: 'Confirm explicitly', text: 'Tick the confirmation statement and click **Apply plan**. Sensitive destructive or rotation actions additionally ask for the exact resource name and sometimes password re-authentication.' },
              { title: 'Track the operation', text: 'Follow durable steps and the sanitized event log. The log streams over SSE with polling fallback and never contains secrets.' },
            ],
          },
          {
            type: 'cards',
            items: [
              { title: 'Plans and operations in depth', text: 'Generations, idempotency, unknown states, inspection, retries and cancellation.', href: '/docs/core/plans-and-operations' },
              { title: 'Open-source stack', text: 'Every engine and library behind the console, with roles and licenses.', href: '/docs/core/open-source-stack' },
            ],
          },
        ],
      },
      {
        id: 'preferences',
        title: 'Language, theme, and account',
        blocks: [
          {
            type: 'list',
            items: [
              'The interface supports English (default) and French. An administrator changes the workspace language in **Settings**.',
              'Use the theme control in the sidebar footer to switch between system, light, and dark themes.',
              'Use **My profile** to update your name, email, and password. Workspace member management lives under **Users** for administrators.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'plans-and-operations',
    title: 'Plans, operations and safety',
    description: 'How Pontria previews changes, prevents stale applies, tracks durable operations, inspects uncertain remote steps, and audits mutations.',
    engines: [
      { name: 'Hono', role: 'Versioned API with OpenAPI contract validation' },
      { name: 'Zod', role: 'Typed request and plan contracts' },
      { name: 'SQLite + Prisma', role: 'Plans, operations, steps, events and audit ledger' },
    ],
    intro: [
      'Pontria never sends arbitrary shell commands to managed hosts. The worker executes a fixed set of typed remote actions over OpenSSH/SFTP, and every change is planned before it is applied.',
      'Understanding plans and operations makes the rest of the documentation easier: every cluster, access point, backup, and credential workflow uses the same machinery.',
    ],
    sections: [
      {
        id: 'lifecycle',
        title: 'Plan lifecycle',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Preflight', text: 'The control plane checks fresh SSH observations, Docker and Compose availability, port reservations, generation, and resource-specific prerequisites. Blocking issues prevent confirmation.' },
              { title: 'Plan creation', text: 'The plan stores the desired specification, a SHA-256 fingerprint, base generation, diff, risks, steps, and a 15-minute expiration. Creating a plan requires an `Idempotency-Key`.' },
              { title: 'Review', text: 'The UI shows the phases that will run on the target. Risks such as shared failure domains or asynchronous replication are warnings unless they are blocking.' },
              { title: 'Apply', text: 'Applying requires `If-Match` with the base generation, `approval.confirmed=true`, and an idempotency key. Expired, already-applied, or stale plans return `412 E_STALE_PLAN`.' },
              { title: 'Receipt', text: 'The worker verifies facts and reservations again just before mutating, executes the steps under locks, and records a receipt tied to the action ID and plan fingerprint.' },
            ],
          },
          {
            type: 'callout',
            tone: 'note',
            title: 'Idempotency and concurrency',
            text: 'Replaying the same idempotency key with the same request returns the same plan. A different request with the same key is refused with `409 E_CONFLICT`. Concurrent applies on one resource are serialized: one wins, the other gets `409` or `412`.',
          },
        ],
      },
      {
        id: 'operations',
        title: 'Operation states and recovery',
        blocks: [
          {
            type: 'table',
            head: ['State', 'Meaning', 'What you can do'],
            rows: [
              ['`queued`', 'Waiting for the worker.', 'Stop the operation to cancel it before it starts.'],
              ['`running`', 'The worker is executing durable steps.', 'Follow progress and log. Stop is safe between steps; the current step is not interrupted.'],
              ['`waiting_operator`', 'Operator approval or inspection is required, for example after remote inspection attempts are exhausted or a manual LB confirmation is needed.', 'Restart inspection, resume after fixing the cause, or stop the operation.'],
              ['`blocked`', 'A remote step is in an uncertain state (`unknown` / `E_REMOTE_UNKNOWN`).', 'Wait for automatic inspection or restart inspection manually after checking SSH access.'],
              ['`failed`', 'The operation did not complete.', 'Fix the cause and resume/retry the failed or skipped steps without replaying succeeded steps.'],
              ['`succeeded`', 'All steps completed and the observed state was verified.', 'Review the receipt and event log.'],
              ['`canceled`', 'Stopped before completing all steps.', 'Create a new plan when ready.'],
            ],
          },
          {
            type: 'p',
            text: 'If the worker stops during a mutation, the affected step becomes `unknown` rather than a certain failure. The worker inspects the host read-only using the stable action ID: if the receipt confirms the effect, the step is marked succeeded without replay; if absence is proven and the action is idempotent, the same action ID is replayed. Otherwise the operation stays blocked with a diagnostic. Automatic inspection is bounded to three attempts before switching to `waiting_operator`.',
          },
          {
            type: 'callout',
            tone: 'warning',
            title: 'Do not delete locks or state to clear a stuck operation',
            text: 'Let inspection decide, or use **Restart inspection** / **Stop operation** from the resource page. On a host you can inspect staged receipts under the private SSH account directory `~/.ha-manager/services/<serviceId>/receipts/` for deployments.',
          },
        ],
      },
      {
        id: 'api',
        title: 'API and audit basics',
        blocks: [
          {
            type: 'p',
            text: 'The panel is backed by a versioned Hono API documented with OpenAPI at `/api/v1/openapi.json`. The same authentication session or API credentials protect mutations, and role permissions are enforced server-side on every request.',
          },
          {
            type: 'code',
            code: 'curl -fsS http://127.0.0.1:3000/api/v1/health/live\ncurl -fsS http://127.0.0.1:3000/api/v1/health/ready\ncurl -fsS http://127.0.0.1:3000/api/v1/openapi.json | head',
            caption: 'Shell · health endpoints and OpenAPI document',
          },
          {
            type: 'list',
            items: [
              'Secrets are encrypted in the vault with AES-256-GCM and are never returned by the API; responses expose only `secretRef` or `hasSecret` indicators.',
              'Every mutation writes an audit record with actor, workspace, action, target, request ID, and outcome.',
              'Operation events are sanitized before storage. Plans, DTOs, logs, and artifacts never contain plaintext secrets.',
              'Authentication rate limiting protects sign-in attempts; CSRF/Origin checks, UUID scoping, and typed command allowlists limit the attack surface.',
            ],
          },
        ],
      },
      {
        id: 'next',
        title: 'Where plans are used',
        blocks: [
          {
            type: 'cards',
            items: [
              { title: 'Docker deployments', text: 'Catalog and custom services, preflight, plan review, operation log, removal and volume purge.', href: '/docs/infrastructure/deployments' },
              { title: 'PostgreSQL HA', text: 'Three Patroni members and three etcd voters with reviewed creation, switchover, and maintenance plans.', href: '/docs/databases/postgresql' },
              { title: 'Redis HA', text: 'Redis primary and replicas with three Sentinels, TLS, ACLs, and controlled failover.', href: '/docs/databases/redis' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'open-source-stack',
    title: 'Open-source engine stack',
    description: 'The open-source engines, daemons, and libraries Pontria orchestrates, with their role and license.',
    engines: [
      { name: 'PostgreSQL 18.7', role: 'Primary relational database engine' },
      { name: 'Patroni 5.0.0', role: 'PostgreSQL high-availability orchestrator' },
      { name: 'etcd 3.6.11', role: 'Distributed consensus store for Patroni' },
      { name: 'Redis 8.4.10', role: 'Cache, queue, and key-value engine' },
      { name: 'Sentinel', role: 'Redis primary discovery and failover' },
      { name: 'HAProxy 3.2.29', role: 'TCP load balancer and role-aware proxy' },
      { name: 'PgBouncer 1.26.2', role: 'PostgreSQL connection pooler' },
      { name: 'pgBackRest 2.60.2', role: 'PostgreSQL backup and PITR' },
    ],
    intro: [
      'Pontria does not replace the databases, proxies, or backup engines it manages. The control plane generates, validates, and deploys configuration for well-known open-source engines on your hosts, and keeps those engines running even if the panel is down.',
      'This page is the quick reference for which open-source project powers each feature, which version the project pins, and under which license it is distributed.',
    ],
    sections: [
      {
        id: 'managed-engines',
        title: 'Managed infrastructure engines',
        blocks: [
          {
            type: 'table',
            head: ['Engine', 'Version', 'Role in Pontria', 'License'],
            rows: [
              ['PostgreSQL', '18.7', 'Transactional database inside HA clusters', 'PostgreSQL License'],
              ['Patroni', '5.0.0', 'Leader election, replication policy, switchover, restart via its REST API', 'MIT'],
              ['etcd', '3.6.11', 'DCS quorum for Patroni (three voters)', 'Apache-2.0'],
              ['Redis', '8.4.10', 'Primary and replica data nodes', 'RSALv2 / SSPLv1 / AGPLv3 (tri-license)'],
              ['Redis Sentinel', 'bundled with Redis 8.4.10', 'Master discovery, quorum, controlled failover', 'Redis tri-license'],
              ['HAProxy', '3.2.29', 'PostgreSQL write/read endpoints and TLS passthrough pool port', 'GPL-2.0-or-later with exceptions'],
              ['PgBouncer', '1.26.2', 'Transaction/session connection pooling for PostgreSQL', 'ISC (plus base image components)'],
              ['pgBackRest', '2.60.2', 'Full, differential, incremental backups, WAL archive, verify, PITR restore', 'MIT'],
            ],
          },
          {
            type: 'p',
            text: 'Images and versions are pinned in the contracts and lab configuration. Every cluster, proxy, and backup plan records the version reference it uses and validates ports, TLS, and topology before applying.',
          },
        ],
      },
      {
        id: 'host-runtime',
        title: 'Host runtime and transport',
        blocks: [
          {
            type: 'table',
            head: ['Component', 'Role', 'License'],
            rows: [
              ['Docker Engine', 'Runs service containers, cluster members, proxies, and restore containers', 'Apache-2.0'],
              ['Docker Compose', 'Isolated project per service/cluster node, validated before apply', 'Apache-2.0'],
              ['OpenSSH', 'Key-based worker transport, host key verification, controlled logout', 'BSD and third-party licenses'],
              ['SFTP', 'Private configuration staging, receipt transfer, verification file read', 'Part of OpenSSH'],
              ['Debian 13', 'Base image and lab hosts', 'DFSG (free software licenses)'],
            ],
          },
          {
            type: 'callout',
            tone: 'note',
            title: 'No agent on managed hosts',
            text: 'The worker uses OpenSSH and SFTP only. No daemon is installed on managed Linux hosts, and no arbitrary shell command supplied by a user is accepted.',
          },
        ],
      },
      {
        id: 'catalog',
        title: 'Deployable catalog templates',
        blocks: [
          {
            type: 'table',
            head: ['Template', 'Purpose', 'License'],
            rows: [
              ['Uptime Kuma 2.5.13', 'Self-hosted uptime monitoring UI', 'MIT'],
              ['Adminer 6.3.4', 'Lightweight database administration UI', 'Apache-2.0 / GPL-2.0'],
              ['pgAdmin 4 9.20.0', 'PostgreSQL administration and query tool', 'PostgreSQL'],
              ['pgweb 0.17.0', 'Browser-based PostgreSQL client', 'MIT'],
              ['Gotify 3.2.0', 'Self-hosted push notification server', 'MIT'],
              ['Databasus 3.87.0', 'Database backup management', 'Apache-2.0'],
            ],
          },
          {
            type: 'p',
            text: 'Each template pins an image tag and digest, declares variables, required secrets, ports, volume, license, and source URL. The deployment form shows the pinned image and warnings such as a public bind address.',
          },
        ],
      },
      {
        id: 'control-plane',
        title: 'Control plane stack',
        blocks: [
          {
            type: 'table',
            head: ['Component', 'Role', 'License'],
            rows: [
              ['Next.js 16 + React 19', 'Web console UI', 'MIT'],
              ['Tailwind CSS 4 + Coss UI + Base UI', 'Design system and accessible primitives', 'MIT'],
              ['Hono + @hono/zod-openapi + Zod', 'Versioned API, OpenAPI document, typed contracts', 'MIT'],
              ['Prisma 7 + SQLite', 'Embedded control-plane database', 'Apache-2.0 / SQLite public domain'],
              ['Better Auth', 'Sessions, accounts, roles, rate limiting', 'MIT'],
              ['Node.js 26 + TypeScript', 'Runtime and type safety', 'MIT / Apache-2.0'],
              ['Resend API or SMTP', 'Outbound alert email delivery (self-hosted SMTP or Resend)', 'Provider terms'],
            ],
          },
          {
            type: 'p',
            text: 'The application itself is published under Apache License 2.0. UI components adapted from Coss UI remain under their MIT license.',
          },
        ],
      },
    ],
  },
]
