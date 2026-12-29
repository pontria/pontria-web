import { APP_ISSUES_URL, APP_SECURITY_URL } from '../../site-config'
import type { DocPage } from './types'

export const helpPages: DocPage[] = [
  {
    slug: 'status',
    title: 'Alpha status and known limitations',
    description: 'What Pontria 0.1.0-alpha.1 validates, what remains experimental, and which safeguards to apply before important use.',
    engines: [
      { name: 'Apache 2.0', role: 'Project license' },
      { name: 'cosign', role: 'Keyless signing in the release workflow' },
      { name: 'Syft / Trivy / CodeQL', role: 'Supply chain and security checks' },
    ],
    intro: [
      'Pontria **0.1.0-alpha.1** is a public alpha intended for discovery, testing, and lab evaluation. It is not yet certified for critical production workloads: no external security audit or validation under critical real-world load has been published.',
      'Before using it with important data, take your own backups, test failovers, and run isolated restore drills.',
    ],
    sections: [
      {
        id: 'available',
        title: 'What is available',
        blocks: [
          {
            type: 'list',
            items: [
              'Web panel, versioned OpenAPI API, OpenSSH/SFTP worker, session authentication, roles, and mutation audit.',
              'Linux server inventory, host fingerprint verification, system diagnostics, Docker/Compose installation, and SSH key rotation.',
              'Immutable idempotent plans, networks, stateless Docker deployments, typed variables, AES-256-GCM secrets, six open-source catalog tools, SSH tunnel access, and guarded volume purge.',
              'PostgreSQL HA with Patroni + etcd on three members (up to four data members with an added replica), async/sync/strict replication, switchover, restart, replica add/remove, custom configuration, databases, roles, grants, guarded SQL migrations, and complete deletion.',
              'Redis HA with Sentinel TLS, primary/replica replication, dedicated ACLs, controlled failover, custom configuration, and deletion.',
              'HAProxy, PgBouncer, native Sentinel, and private admin access points; TCP LB, Cloudflare LB, and floating IP exposures with generated client guides for Prisma, `pg`, `psql`, and `redis-cli`.',
              'pgBackRest backups locally or to S3-compatible storage with dual destinations, Redis RDB and SQLite control-plane backups, isolated restores with PostgreSQL PITR.',
              'Metrics every 15 s, deduplicated alerts, acknowledgements, silences, history, and email notifications via SMTP or Resend.',
              'Read-only import of existing containers/volumes, etcd/Sentinel voter replacement, internal credential and PKI rotation, documented upgrades and restore procedures.',
              'English and French UI, light/dark/system themes, responsive from 360 px, keyboard navigation, verified contrast, and live server usage read over SSH.',
            ],
          },
        ],
      },
      {
        id: 'limitations',
        title: 'Known limitations',
        blocks: [
          {
            type: 'list',
            items: [
              '**No production certification**: run your own backups, switchover tests, and restore drills before important use.',
              '**Redis**: replication is asynchronous (no RPO 0) and no Redis PITR is offered. The Redis proxy is disabled; clients use native Sentinel.',
              '**PostgreSQL**: hardware watchdog in `required` mode is blocked at preflight because fencing is not certified. Scheduled PostgreSQL backups work autonomously outside the panel; Redis and control-plane scheduled backups depend on the worker.',
              '**Release publication**: the GitHub Release workflow publishes a multi-arch GHCR image with provenance, SBOM, and cosign keyless signature. Validate the published image in your environment before production use; local release builds with `scripts/release.sh` require `syft` and `cosign`.',
              '**Reverse proxy and SSE**: HTTPS reverse proxy deployments must preserve the public origin and SSE streaming connections; this setup is not validated for every proxy.',
              '**Purges and rotations**: real volume purges, credential rotations, and image publication must be validated in your environment; always start on disposable lab volumes.',
            ],
          },
          {
            type: 'callout',
            tone: 'warning',
            title: 'Reserve destructive actions for tested environments',
            text: 'Volume purge and complete cluster deletion are irreversible. Until you have validated backups and restores, keep data volumes and use non-destructive retirement instead.',
          },
        ],
      },
      {
        id: 'security',
        title: 'Security and good practices',
        blocks: [
          {
            type: 'list',
            items: [
              'Secrets stay out of plans, logs, and API responses. Store `HA_MASTER_KEY` separately from `/data` and backups; it is required to recover the control plane.',
              'Expose Pontria only behind an HTTPS reverse proxy for remote access. Keep the container off direct public internet exposure.',
              'Maintain an independent emergency SSH/provider console path to every managed host.',
              'Verify host fingerprints out of band when security policy requires it, and rotate SSH keys through the controlled flow.',
              'Use a dedicated SSH account; Docker daemon access is equivalent to administrator access on the host.',
              `Never report a vulnerability in a public issue. Follow the private GitHub Security Advisory process described in SECURITY.md of the application repository, or open a [private advisory](${APP_SECURITY_URL}).`,
            ],
          },
        ],
      },
      {
        id: 'contribute',
        title: 'Report and contribute',
        blocks: [
          {
            type: 'cards',
            items: [
              { title: 'Report a problem', text: 'Open an issue in the application repository with the Pontria version, affected resource, and reproduction steps.', href: APP_ISSUES_URL },
              { title: 'Troubleshooting guide', text: 'Check common failure patterns before opening an issue.', href: '/docs/help/troubleshooting' },
              { title: 'Open-source stack', text: 'Review the engines and licenses behind each feature.', href: '/docs/core/open-source-stack' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'troubleshooting',
    title: 'Troubleshooting and runbooks',
    description: 'Diagnose SSH, Docker, port, plan, operation, backup, quorum, and reverse proxy issues with safe recovery steps.',
    engines: [
      { name: 'OpenSSH', role: 'Connection and fingerprint diagnostics' },
      { name: 'Docker Compose', role: 'Host runtime diagnostics' },
      { name: 'Patroni / etcd', role: 'PostgreSQL HA diagnosis' },
      { name: 'Redis Sentinel', role: 'Redis HA diagnosis' },
    ],
    intro: [
      'Most issues surface in one of three places: a server observation, a blocked plan prerequisite, or an operation that is failed, blocked, or waiting for an operator. Fix the observed cause first, then resume or create a new plan.',
      'This page collects the common fixes and the safe recovery rules that apply across features.',
    ],
    sections: [
      {
        id: 'ssh',
        title: 'SSH and server diagnostics',
        blocks: [
          {
            type: 'list',
            items: [
              '**Host key not verified**: open the server details, copy the panel public key into `~/.ssh/authorized_keys` (mode 600, `.ssh` mode 700), then click **Verify and connect**. Compare the `SHA256:` fingerprint from a trusted console if policy requires manual pinning.',
              '**Fingerprint changed**: verify the new key from the server console or provider before replacing the approved fingerprint. Do not blindly accept an unexpected change.',
              '**SSH refused or unreachable**: check the address, port, account, firewall and route; test from inside the Pontria container. For private routes, confirm the host or bastion is reachable from the worker.',
              '**SFTP failed**: after an SFTP interruption, run a read-only diagnostic first. The worker reads a fixed system file for verification.',
              '**Stale observation**: rerun **Test connection** or verification. A stale observation blocks new plans; alert `ssh_stale` flags it.',
              '**Key rotation stuck pending**: the worker must observe that the old key is rejected on the host before deleting the vault secret. Remove the old entry from `authorized_keys`, confirm rejection, then finish the rotation.',
            ],
          },
        ],
      },
      {
        id: 'docker',
        title: 'Docker and deployments',
        blocks: [
          {
            type: 'list',
            items: [
              '**Docker unavailable**: verify the Docker service and account permissions on the host. Docker daemon access is equivalent to administrator access. If missing, use **Install Docker and Compose** with root or passwordless sudo.',
              '**Port conflict**: the preflight refuses collisions on the same host. Choose another published port or free the reservation/process. Reservations cover same address and `0.0.0.0`/`::` wildcard conflicts.',
              '**Plan blocked or stale**: a plan expires after 15 minutes or when generation changes (`412 E_STALE_PLAN`). Create a fresh preview. Confirm blocking prerequisites are resolved.',
              '**Operation blocked with unknown state**: do not delete locks or database rows. Check SSH access, wait for automatic inspection (up to 3 attempts), or use **Restart inspection** / **Stop operation**. Staged receipts are under `~/.ha-manager/services/<serviceId>/receipts/` on the host.',
              '**Service fails to start**: read the sanitized operation log and error. Remember secrets never appear in logs; edit variables/secrets through a new plan. A failed `docker compose up` is definitive and not retried blindly.',
              '**Retained volumes**: removal keeps named volumes. Purge requires exact deployment name, administrator role, and no project container remaining. Never run `docker compose down -v` or prune.',
            ],
          },
        ],
      },
      {
        id: 'clusters',
        title: 'PostgreSQL and Redis clusters',
        blocks: [
          {
            type: 'list',
            items: [
              '**Quorum lost / partition**: check etcd or Sentinel health. Never force a promotion or reset etcd. Preserve nodes and volumes, fix network or restart stopped voters, then verify a single primary and agreement. Only restore a verified backup into a new isolated cluster if quorum cannot be recovered.',
              '**Health stale**: observations older than 60 s force health unknown and raise `health_stale`. Check worker heartbeat, SSH connectivity, and TLS to Patroni/etcd/Sentinel.',
              '**Installation failed**: open the cluster page, read the failed phase, fix the cause, then click **Restart installation**. Succeeded steps are not replayed; uncertain steps must be inspected first.',
              '**Switchover rejected in sync mode**: Patroni only accepts a replica observed as `sync_standby`. Wait for replication health or choose an eligible replica. There is no forced promotion from the panel.',
              '**Credentials rotation refused**: health rotation requires removing/reapplying active PgBouncer pools first. Internal rotations also require a recent verified backup and healthy cluster; keep pending secrets for inspection if a step fails.',
              '**Redis writes failing at maxmemory**: `noeviction` rejects writes instead of evicting keys; increase `maxmemoryMiB`/container memory margin or choose an appropriate eviction policy through a config plan. Redis data containers are not restarted for config changes.',
              '**Replica removal refused**: only 4→3 placement is allowed, only for an observed replica, never the primary, and only with a recent verified `pg_full` backup.',
            ],
          },
        ],
      },
      {
        id: 'backups',
        title: 'Backups, restores and monitoring',
        blocks: [
          {
            type: 'list',
            items: [
              '**Backup failed**: inspect the run error; verify S3 endpoint, bucket, region, CA, credentials and stanza sync; check primary role and volume space; then click **Backup now**. Do not delete failed run history or artifacts manually.',
              '**Restore unavailable**: only verified, non-purged artifacts can restore. A PITR target must be UTC, after `backupStopTime`, and not in the future. Redis has no PITR. S3 restore refuses if storage fingerprint changed.',
              '**SQLite restore needs master key**: the encrypted backup artifact requires the same external `HA_MASTER_KEY` to decrypt. Restore into a new isolated instance and verify `PRAGMA integrity_check`.',
              '**Disk low**: free only approved old backups or add storage; never remove cluster volumes. Pause a backup policy if the repository lacks capacity; incomplete backups are never marked verified.',
              '**Emails not received**: check the badge and recent deliveries in **Settings → Email alerts**; send a test email. Verify sender domain in Resend or SMTP host, port, TLS mode, credentials, and recipient list. Check minimum severity and that alerts were not already notified or snoozed.',
              '**Worker stale alert**: ensure the container is running and `/api/v1/health/ready` is 200. The readiness endpoint checks SQLite and worker heartbeat.',
            ],
          },
        ],
      },
      {
        id: 'proxy',
        title: 'Control plane, reverse proxy and SSE',
        blocks: [
          {
            type: 'list',
            items: [
              '**Startup fails**: never delete `/data`. Check that the volume is mounted, `BETTER_AUTH_URL` is the exact public origin, `HA_MASTER_KEY` matches existing data, and readiness passes. Take a backup before any repair attempt.',
              '**Cookie or auth issues behind proxy**: preserve the public HTTPS origin and forwarded headers; set `BETTER_AUTH_URL` exactly. Verify secure cookies and same-origin behavior after proxy changes.',
              '**Operation log does not stream**: keep SSE connections open through the reverse proxy and set a read timeout longer than normal requests. The UI falls back to polling with reconnection; check browser/network diagnostics if updates stop entirely.',
              '**Upgrade rollback**: additive migrations run under a lock at startup. Rolling back the image is safe only if the schema stayed compatible; otherwise restore the SQLite backup into a new isolated instance with the same master key and reconcile stale jobs before resuming.',
              '**Docker Compose standalone**: expose only port `3000` internally, mount `/data`, do not mount the host Docker socket, and use readiness `/api/v1/health/ready` as the healthcheck.',
            ],
          },
          {
            type: 'cards',
            items: [
              { title: 'Plans and operations', text: 'How unknown states, inspection, retries and cancellation work.', href: '/docs/core/plans-and-operations' },
              { title: 'Backups runbooks', text: 'Backup failure, disk pressure, restore drill, and control-plane recovery.', href: '/docs/operations/backups' },
              { title: 'Lifecycle and upgrades', text: 'Rotations, consensus replacement, retire/purge, and uninstall.', href: '/docs/operations/lifecycle' },
            ],
          },
        ],
      },
    ],
  },
]
