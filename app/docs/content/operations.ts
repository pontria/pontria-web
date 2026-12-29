import type { DocPage } from './types'

export const operationsPages: DocPage[] = [
  {
    slug: 'backups',
    title: 'Backups and isolated restores',
    description: 'Configure pgBackRest, Redis RDB, and SQLite control-plane backup plans, destinations, retention, and isolated restore drills.',
    engines: [
      { name: 'pgBackRest 2.60.2', role: 'PostgreSQL full/WAL backups, verify, PITR restore' },
      { name: 'Redis RDB', role: 'Synchronous SAVE snapshot with checksum' },
      { name: 'SQLite backup API', role: 'Consistent control-plane database backup' },
      { name: 'S3 (SigV4 + TLS)', role: 'Optional local+S3 or S3-only artifact destination' },
    ],
    image: { src: '/dashboard/backups.webp', alt: 'Backups page showing backup plans, destinations, recent runs and restore status' },
    intro: [
      'Pontria manages three backup types: **PostgreSQL full + WAL with pgBackRest 2.60.2**, **Redis encrypted RDB**, and **SQLite control-plane backup** through the SQLite backup API. Each plan defines target, schedule, retention, and destination.',
      'Restores are always performed on isolated targets with fresh directories and are never attached to an active endpoint or primary volume.',
    ],
    sections: [
      {
        id: 'storage',
        title: 'Configure backup storage (optional S3)',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open Settings → S3 configuration', text: 'Enter the S3-compatible endpoint, port, bucket, region, access key, secret key, and optional CA certificate. The secret is encrypted in the vault with `HA_MASTER_KEY` and is never returned by the API.' },
              { title: 'Save the storage', text: 'The save is audited as `backup_storage.updated` and queues a `cluster_sync_backup_config` task for each PostgreSQL cluster in `ready` or `degraded` state.' },
              { title: 'Wait for stanza synchronization', text: 'The worker writes `pgbackrest.conf` and optional `s3-ca.crt`, applies the config to Patroni containers without restarting them, and initializes stanzas for the configured repositories. No S3 environment variables are read.' },
              { title: 'Choose destination per plan', text: 'Each backup plan chooses **Local only**, **S3 only**, or **Local + S3**. Changing repository does not migrate existing backups: a restore uses the matching available repository and refuses an S3 artifact whose storage fingerprint differs.' },
            ],
          },
          {
            type: 'callout',
            tone: 'note',
            title: 'How PostgreSQL repositories work',
            text: 'pgBackRest always configures `repo1` as the local posix repository (`/var/lib/pgbackrest`) and, when S3 is configured, `repo2` as S3 over verified TLS under `/clusters/<clusterId>`. WAL archive-push feeds every configured repository. A `both` plan takes and verifies one full backup per repository in the same run.',
          },
        ],
      },
      {
        id: 'plans',
        title: 'Create a backup plan',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open Backups', text: 'Select **Backups** in the sidebar.' },
              { title: 'Click Add backup plan', text: 'The form adapts to the target engine.' },
              { title: 'Choose the target', text: 'Select PostgreSQL cluster (`pg_full`), Redis cluster (`redis_rdb`), or Control Plane (`cp_sqlite`). The target fixes the backup kind and retention semantics.' },
              { title: 'Set name and schedule', text: 'Enter a unique plan name and choose **Manual**, **Hourly**, or **Daily** with a trigger time in `HH:MM` (24 h) and an IANA time zone such as `UTC` or `Europe/Paris`.' },
              { title: 'Set retention and destination', text: 'Choose full retention from 1 to 30 and the destination: local, S3, or both. S3 options require S3 configuration in **Settings**.' },
              { title: 'Save and enable the plan', text: 'Save the policy. The plan appears in the list with last run, latest state, and actions to edit, enable/disable, or run **Backup now**.' },
            ],
          },
          {
            type: 'screenshot',
            src: '/dashboard/backups.webp',
            alt: 'Backups page with backup plans list and backup history',
            caption: 'Backups list combines plans, recent runs, restore history, and quick actions.',
          },
        ],
      },
      {
        id: 'engines',
        title: 'What each backup engine does',
        blocks: [
          {
            type: 'table',
            head: ['Kind', 'Engine', 'Details', 'PITR'],
            rows: [
              ['`pg_full`', 'pgBackRest 2.60.2', 'Runs `--type=full` with WAL archiving, retention, `verify`, and `info --output=json`. Every node gets `pgbackrest.conf` (0600) and a generated repository encryption password per cluster.', 'Yes — restore to a UTC timestamp or latest consistent state.'],
              ['`redis_rdb`', 'Redis SAVE', 'Runs synchronous `SAVE` over TLS admin on the primary, copies `/data/dump.rdb`, verifies SHA-256, and encrypts the artifact outside the cluster with AES-256-GCM.', 'No — RPO is the last snapshot.'],
              ['`cp_sqlite`', 'SQLite backup API', 'Uses `infra/control-plane/backup.mjs` (not a raw copy of a live file), encrypts the artifact with a per-run derived key, and stores it locally and/or in S3.', 'No — full database artifact.'],
            ],
          },
          {
            type: 'callout',
            tone: 'tip',
            title: 'PostgreSQL keeps backing up without the panel',
            text: 'A local script runs inside the Patroni container: daily full backup at 02:00 UTC by default, verifies `pg_is_in_recovery() = f`, uses `flock` and idempotent stanza-create, then runs backup + verify. Status is written to `/var/lib/pgbackrest/local-backup.status`. The interval file `/var/lib/pgbackrest/local-backup.interval` (seconds ≥ 5) allows lab cadence without redeploying the cluster. Redis and control-plane scheduled backups depend on the worker.',
          },
          {
            type: 'callout',
            tone: 'warning',
            title: 'Master key is the recovery secret',
            text: 'Encrypted Redis and SQLite artifacts are AES-256-GCM envelopes whose key is derived from the external `HA_MASTER_KEY` and workspace/run identifiers. Store `HA_MASTER_KEY` separately from `/data` and from backups, otherwise the artifacts cannot be decrypted.',
          },
        ],
      },
      {
        id: 'restore',
        title: 'Inspect a run and test an isolated restore',
        blocks: [
          {
            type: 'screenshot',
            src: '/dashboard/backup-detail.webp',
            alt: 'Backup run details with verified status, kind, target, destination, duration, checksum, artifact, manifest and isolated restore section',
            caption: 'A backup detail shows kind, target, destination, status, checksum, artifact reference, manifest, and restore controls.',
          },
          {
            type: 'steps',
            items: [
              { title: 'Open a verified backup', text: 'Click a backup run in history. Check status `verified`, checksum, labels, size, repository, start/end times, and manifest metadata. Failed or purged runs cannot be restored.' },
              { title: 'Plan the restore', text: 'Click **Restore isolated**. For PostgreSQL, optionally enter a UTC PITR target between the end of the backup and now. Pontria refuses a purged artifact, a PITR target on Redis, a target earlier than `backupStopTime`, or a future target.' },
              { title: 'Apply the restore', text: 'The worker creates a fresh directory `/data/restores/<restoreRunId>/pgdata` (refusing existing directories) and restores pgBackRest with `--type=time --target=... --target-action=promote` or `--type=immediate` when no target is given, `--archive-mode=off`.' },
              { title: 'Inspect the isolated PostgreSQL target', text: 'A second isolated PostgreSQL container runs on `127.0.0.1:55432` with SSL disabled and a dedicated socket, on a container named `ha-restore-<runId>`. The worker waits for `pg_is_in_recovery=f`, records databases and version, and leaves the container for verification. No endpoint is attached and no primary volume is touched.' },
              { title: 'Inspect isolated Redis or SQLite targets', text: 'Redis restore decrypts the envelope into `/data/restores/<restoreId>/dump.rdb`, verifies checksum and `REDIS` header, starts a new Redis with `--network none` and a Unix socket only, then checks `PING`, `DBSIZE`, and TTL keys. SQLite restore writes `/data/restores/<restoreId>/ha-manager.sqlite`, runs `PRAGMA integrity_check`, counts workspaces/users/secrets/servers/clusters, and returns `keyRecoveryRequired=true`.' },
              { title: 'Destroy the restore container', text: 'Verify the restored data, then remove the isolated container manually when you no longer need it. Restores never modify source clusters.' },
            ],
          },
          {
            type: 'callout',
            tone: 'note',
            title: 'Restoring the control plane into a new instance',
            text: 'Bring up a new Pontria container with the restored SQLite file, the same external master key, and the same `/data` secrets as needed. Verify authentication, clusters, and SSH diagnostics before any mutation. Stale generations/plans must be reconciled with operator approval before resuming work.',
          },
        ],
      },
      {
        id: 'runbooks',
        title: 'Backup runbooks',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Failed or stale backup', text: 'Open the failed run and read its error; check the `backup_failed` or `backup_stale` alert. Verify S3 settings (endpoint, port, bucket, CA, credentials), plan destination, stanza sync, primary role and pgBackRest volume space. Fix the cause and click **Backup now**. Keep the history; do not delete artifacts manually.' },
              { title: 'Disk pressure', text: 'When `disk_low` triggers (< 1,024 MiB free), inspect SSH facts and volumes. Never run `docker compose down -v`, `prune`, or remove data volumes. Free only approved old backups according to retention, temporary logs, or add storage. Pause a policy before increasing storage if needed.' },
              { title: 'Retention and purging', text: 'Retention applies after a successful verified backup. For wrapped artifacts (`cp_sqlite`, `redis_rdb`) linked to a policy, files beyond `retentionCount` are removed and manifest marked `pruned=true`; audit history stays and restore of purged artifacts is refused. Never aggressively expire before a verified success.' },
            ],
          },
          {
            type: 'cards',
            items: [
              { title: 'Monitoring and alerts', text: 'Alert rules, deduplication, snooze, email notifications, and history.', href: '/docs/operations/monitoring' },
              { title: 'Lifecycle and recovery', text: 'Retirement, volume purge, rotations, control-plane upgrade, and uninstall.', href: '/docs/operations/lifecycle' },
              { title: 'Troubleshooting', text: 'Common failure patterns and recovery checklists.', href: '/docs/help/troubleshooting' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'monitoring',
    title: 'Monitoring, alerts and email notifications',
    description: 'Review metrics, acknowledge and snooze deduplicated alerts, configure SMTP or Resend email delivery, and run operational drills.',
    engines: [
      { name: 'Pontria worker collector', role: 'Collects bounded metrics every 15 seconds' },
      { name: 'SQLite time series', role: 'Bounded metric samples and alert history' },
      { name: 'SMTP (node:net/tls)', role: 'Self-hosted email delivery' },
      { name: 'Resend API', role: 'HTTPS transactional email with idempotency keys' },
    ],
    image: { src: '/dashboard/monitoring.webp', alt: 'Monitoring page with alerts summary, severity filters and operational alert list' },
    intro: [
      'The **Monitoring** screen combines deduplicated alerts, a bounded metrics store, 24-hour inline SVG charts, and email notifications. The worker collects metrics every 15 seconds without installing an external Prometheus exporter in this version.',
      'This guide covers the alert and metrics tabs, alert lifecycle controls, email configuration, and the collection rules.',
    ],
    sections: [
      {
        id: 'alerts',
        title: 'Review and handle alerts',
        blocks: [
          {
            type: 'screenshot',
            src: '/dashboard/monitoring.webp',
            alt: 'Monitoring alerts tab with summary band, open alerts, severity and controls',
            caption: 'Monitoring opens on open alerts sorted by status and severity, with summary counters and update controls.',
          },
          {
            type: 'steps',
            items: [
              { title: 'Read the summary band', text: 'Check healthy clusters, open critical alerts, backups needing attention, worker heartbeat (threshold 20 s), and last update time.' },
              { title: 'Filter and inspect', text: 'Search and filter by status, severity, rule, resource, and time window. Expand an alert to see its details: threshold, affected members, backup run, timestamps, and links to the resource or plan.' },
              { title: 'Acknowledge or resolve', text: 'Use **Acknowledge** or **Resolve** on one alert or bulk-acknowledge several. Every action is timestamped and audited.' },
              { title: 'Snooze expected events', text: 'Snooze for 1 hour, 24 hours, or a custom 5–10,080 minutes during maintenance. A snoozed alert reopens when the silence expires if the condition persists, and resolves immediately when the condition disappears.' },
              { title: 'Pause live refresh', text: 'Use **Pause** to freeze the view during investigation and **Refresh** to reload. Alerts resolve automatically when a resource is deleted or retired and its samples are purged.' },
            ],
          },
          {
            type: 'table',
            head: ['Rule', 'Threshold or condition'],
            rows: [
              ['`ssh_stale`', 'SSH observation missing or expired.'],
              ['`disk_low`', 'Less than 1,024 MiB available on a server.'],
              ['`no_primary` / `ambiguous_primary`', 'Zero or more than one member observed as primary.'],
              ['`no_quorum`', 'etcd quorum (PostgreSQL) or Sentinel quorum (Redis) lost.'],
              ['`replication_lag`', 'Lag exceeds `maximumLagOnFailoverBytes` from the plan.'],
              ['`proxy_unhealthy`', 'Proxy replica unhealthy or health observation older than 30 s.'],
              ['`backup_stale` / `backup_failed`', 'Latest verified backup too old or a backup run failed.'],
              ['`health_stale`', 'Cluster observation older than 60 s; health is forced unknown and never displayed healthy.'],
              ['`restore_failed` / `worker_stale`', 'Restore failure or worker heartbeat older than threshold.'],
            ],
          },
        ],
      },
      {
        id: 'metrics',
        title: 'Inspect metrics and history',
        blocks: [
          {
            type: 'screenshot',
            src: '/dashboard/monitoring-metrics.webp',
            alt: 'Monitoring metrics tab listing resource, metric, value, date and History buttons with filters',
            caption: 'The Metrics tab lists the latest value per series, with search, type filter, and a History chart per metric.',
          },
          {
            type: 'list',
            items: [
              'The worker collects bounded metrics every 15 s: SSH freshness (0/1), free disk MiB, cluster health, etcd/Sentinel quorum, replication lag bytes, healthy/expected proxy replicas, worker heartbeat age, queued operations/backups/tasks, and age of last verified backup.',
              'Samples are kept per workspace up to 5,000; older samples are pruned to retain about 4,000.',
              'Click **History** on a row to see the last 24 hours rendered as an inline SVG line, with readable labels, units, and real timestamps.',
              'Use **Metrics** filters by resource, metric, or unit, and switch to the **Alerts** tab for incidents. Cluster management remains inside each cluster detail page.',
            ],
          },
          {
            type: 'callout',
            tone: 'note',
            title: 'Alert thresholds are fixed in this alpha',
            text: 'Alert thresholds are defined in the worker with built-in defaults and are not configurable per workspace. An optional external Prometheus exporter is not installed; metrics remain bounded in SQLite.',
          },
        ],
      },
      {
        id: 'email',
        title: 'Configure email notifications',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open Settings → Email alerts', text: 'Requires workspace edit permission.' },
              { title: 'Choose the provider', text: 'Pick **SMTP** for a self-hosted relay or **Resend** for the HTTPS API. SMTP supports EHLO, STARTTLS or implicit TLS, AUTH PLAIN/LOGIN, MAIL/RCPT/DATA, and an optional TLS verification toggle for internal relays.' },
              { title: 'Set sender, recipients and threshold', text: 'Enter the sender, 1 to 20 recipients, minimum severity (`info`, `warning`, or `critical`), and enable notifications. SMTP password or Resend API key is encrypted in the vault and never returned; the API exposes only `hasSmtpPassword` / `hasResendApiKey` booleans.' },
              { title: 'Send a test email', text: 'Click **Send test email**. It uses the saved configuration and logs the result in the delivery history (`sent`/`failed`).' },
              { title: 'Understand de-duplication', text: 'The worker emails each open, unnotified alert reaching the severity threshold. `Alert.notifiedAt` prevents duplicates and `Alert.notificationKey` gives Resend a stable idempotency key. Failures retry at most once per minute. Enabling notifications marks existing open alerts as notified to avoid a backlog blast; reopening, snooze expiry, or severity escalation resets notification state. Emails link to `/app/monitoring` using `HA_PUBLIC_URL` with fallback to `BETTER_AUTH_URL`.' },
            ],
          },
        ],
      },
      {
        id: 'runbooks',
        title: 'Operational runbooks',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Quorum loss or primary failure', text: 'Check DCS, Patroni, or Sentinel reports. Never force a primary role from the UI or promote manually. Preserve nodes and volumes, isolate faulty network, verify survivors and `no_quorum`/`health_stale` alerts. Recover network/majority; if unrecoverable restore a verified backup into a new isolated cluster and document data loss.' },
              { title: 'Control plane unavailable', text: 'Clusters keep running through Patroni/Sentinel/HAProxy/PgBouncer and local pgBackRest timer. Restart the container with `/data` and master key; verify `/health/ready`, worker heartbeat, and resume operations without replaying `unknown` steps. If restored from backup, use a new isolated instance with the master key, verify integrity and SSH, freeze mutations until stale plans are reconciled.' },
              { title: 'Drill', text: 'Stop the control plane on a test system, confirm clusters keep serving, run isolated PostgreSQL PITR, Redis, and SQLite restores, measure duration, verify checksums, confirm sources unchanged, then remove restore containers.' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'lifecycle',
    title: 'Lifecycle, rotations and upgrades',
    description: 'Placement changes, consensus voter replacement, credential and PKI rotations, control-plane upgrades, retire/purge, and uninstall.',
    engines: [
      { name: 'Patroni + etcd', role: 'PostgreSQL membership and DCS consensus' },
      { name: 'Redis Sentinel', role: 'Redis consensus and voter replacement' },
      { name: 'pgBackRest 2.60.2', role: 'Historical backup key compatibility' },
      { name: 'Docker Compose', role: 'Single control-plane container upgrade' },
    ],
    image: { src: '/dashboard/postgresql-maintenance.webp', alt: 'PostgreSQL maintenance tab with add replica, internal credential rotation and PKI rotation' },
    intro: [
      'Lifecycle operations change a running system without recreating data: adding or removing a PostgreSQL replica, replacing an etcd or Sentinel voter, rotating credentials or PKI, tuning configuration, upgrading Pontria, and eventually retiring or purging resources.',
      'Every change is reversible where possible, uses durable tasks or reviewed plans, and requires fresh observations and recent verified backups for risky operations.',
    ],
    sections: [
      {
        id: 'replica',
        title: 'Add or remove a PostgreSQL replica',
        blocks: [
          {
            type: 'screenshot',
            src: '/dashboard/postgresql-maintenance.webp',
            alt: 'PostgreSQL maintenance tab with add replica form and rotation controls',
            caption: 'Add a fourth replica or remove a non-primary replica from the Maintenance tab; each change produces a reviewed plan.',
          },
          {
            type: 'steps',
            items: [
              { title: 'Add a replica', text: 'In **Maintenance → PostgreSQL topology**, choose a free verified server, member name (`pg-4`), PostgreSQL port, and Patroni port. Preview and apply the plan. Only the new node certificate is signed by the existing CA; existing containers and volumes are untouched. The new data-only node uses host networking, joins the existing etcd DCS, and Patroni bootstraps it from the primary. The task waits for a healthy 4-member streaming observation.' },
              { title: 'Remove a replica', text: 'Removal is allowed only from four to three members, only for an observed replica (never a primary or unknown role), and with a recent verified `pg_full` backup. The worker re-applies configuration files, runs `docker compose up -d --remove-orphans` on the removed server to remove the Patroni container while preserving the `pgdata` volume, and checks that data identity and quorum of remaining nodes are intact.' },
              { title: 'Consensus changes are separate', text: '`cluster.apply` refuses any etcd/Sentinel membership rewrite with `E_UNSUPPORTED`. Use the dedicated consensus replacement task so a quorum is never blindly modified.' },
            ],
          },
        ],
      },
      {
        id: 'consensus',
        title: 'Replace an etcd or Sentinel voter',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Prepare', text: 'An administrator selects the existing voter, a replacement server with verified SSH and fresh observation, types the exact cluster name, and provides an optional reason. Preflight requires distinct failure domains, free ports, and a recent verified backup (`pg_full` or `redis_rdb`).' },
              { title: 'etcd replacement', text: 'Requires a healthy etcd quorum with the two other voters healthy and a single PostgreSQL primary. Removes the old member via etcd v3 `member/remove` (or resumes after removal), adds the new member as a learner with `isLearner=true`, starts etcd with `--initial-cluster-state=existing`, waits for sync, promotes the learner, then checks three non-learner voters and quorum. Patroni configs are applied one data node at a time, primary last, without changing data volumes.' },
              { title: 'Sentinel replacement', text: 'Requires the two other Sentinels healthy, quorum agreement, and healthy Redis data. Deploys a new Sentinel pointing to the current primary, waits for quorum, agreement, and peer discovery across all three (`SENTINEL sentinels`), then removes the old Sentinel container from its server while preserving the volume. Redis data containers are not restarted.' },
              { title: 'Recovery limits', text: 'Never run replacement with fewer than two healthy voters or already-lost quorum. Preserve nodes and volumes and follow the disaster recovery runbook. An interrupted task leaves the real state visible (member removed or learner); inspect etcd/Sentinel before creating another request. The old consensus container on a server with no remaining data role is not cleaned automatically.' },
            ],
          },
        ],
      },
      {
        id: 'rotations',
        title: 'Credential, PKI and backup key rotations',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Rotate application role passwords', text: 'Two-step `stage` then `apply` per role. Stage creates a pending secret; apply runs `ALTER ROLE ... PASSWORD` with a SCRAM verifier and promotes the secret. Initial owner roles atomically update the cluster credentials JSON.' },
              { title: 'Rotate internal cluster credentials', text: 'Administrator action requiring exact cluster name and recent verified backup, healthy cluster, and two steps. PostgreSQL targets: `superuser`, `replication`, `restapi`, `health`, `backup`. Redis targets: `admin`, `replica`, `sentinel`, `sentinel-node`, `client`. Stage creates pending secrets; apply uses a rolling restart (PostgreSQL one member at a time, primary last) or doubled ACL hashes with verification before old removal (Redis). Health rotation is refused while active PgBouncer pools use that password.' },
              { title: 'Rotate backup encryption keys', text: 'Each key has a `keyId`. Rotation moves the new key to a dedicated repository path (`/var/lib/pgbackrest/keys/<keyId>` or S3 `/clusters/<id>/keys/<keyId>`) and archives the old key and path in `backupKeyHistory` and `configs/pgbackrest-keys.json` (0600). New backups record `backupKeyId`; restores select the archived key automatically. Old backups are neither migrated nor deleted.' },
              { title: 'Rotate PKI for legacy clusters', text: 'Clusters without a stored CA key use the PKI rotation task: deploy old+new CA trust with old node certificates, then new node certificates with double trust, then remove the old CA. Each stage restarts one node at a time, primary last, and waits for single primary, three healthy etcd voters, and streaming replicas. Do not blindly retry a step left in an uncertain state.' },
            ],
          },
          {
            type: 'callout',
            tone: 'warning',
            title: 'Failure during rotation',
            text: 'If any step fails, the pending secret is kept for inspection and the active secret is not overwritten. Inspect the operation and remote state before resuming. For PostgreSQL, old and new Patroni REST passwords are tolerated during transition; for Redis, old and new hashes coexist until acceptance verification completes.',
          },
        ],
      },
      {
        id: 'upgrade',
        title: 'Upgrade and restore the control plane',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Take a control-plane backup', text: 'Use the backup feature or `node infra/control-plane/backup.mjs`, keep the file outside the container, and store `HA_MASTER_KEY` separately.' },
              { title: 'Deploy the new image or digest', text: 'Keep the same `/data` volume and the same permanent secrets. Additive migrations run under a lock at startup; readiness must turn green again after the new container starts.' },
              { title: 'Rollback only when schema-compatible', text: 'An application rollback is safe only if the schema stayed compatible. Otherwise restore the SQLite backup into a new isolated instance with the same master key, reconcile stale jobs/plans, and get operator approval before resuming mutations.' },
              { title: 'Recover clusters if needed', text: 'PostgreSQL, Redis, etcd, HAProxy, and PgBouncer run outside the control plane and keep serving while it is down. The local pgBackRest timer also keeps running. On restart, the worker observes real state; uncertain remote steps remain blocked until inspected.' },
            ],
          },
          {
            type: 'code',
            code: 'docker compose -f infra/release/compose.yaml --env-file .env.release up -d\ncurl -fsS http://127.0.0.1:3000/api/v1/health/ready',
            caption: 'Shell · upgrade with the same volume and secrets, then verify readiness',
          },
        ],
      },
      {
        id: 'retire',
        title: 'Retire, purge and uninstall',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Retire a cluster without deleting data', text: 'Requires exact cluster name, administrator role, recent verified backup (`pg_full` or `redis_rdb`), no active/blocked operation, and no active access points. Stops containers with `docker compose down --remove-orphans` without `-v`; volumes stay inventoried and retained.' },
              { title: 'Purge retained volumes', text: 'Separate administrator-approved action with password re-authentication, exact name, retired state, no active access points, recent verified backup, and inventoried volumes. The worker refuses if any project container still exists and removes only listed volumes matching the cluster prefix `ha-pg-…` or `ha-rd-…`; foreign and other cluster volumes are always preserved. Test purges only on disposable lab volumes.' },
              { title: 'Delete from a PostgreSQL danger zone', text: 'Full deletion stops containers, removes project volumes including pgBackRest, releases ports, marks the cluster deleted, and cancels queued/waiting operations. It is irreversible and requires only exact name confirmation in this alpha — back up externally first.' },
              { title: 'Uninstall Pontria', text: 'Stop the container, export a sanitized inventory if needed, revoke the panel SSH key on every managed host and verify rejection. Preserve clusters, service volumes, and backups; never delete data volumes by default. Keep `HA_MASTER_KEY` securely if you retain encrypted backups.' },
            ],
          },
        ],
      },
    ],
  },
]
