import type { DocPage } from './types'

export const databasesPages: DocPage[] = [
  {
    slug: 'postgresql',
    title: 'PostgreSQL HA with Patroni and etcd',
    navTitle: 'PostgreSQL · Patroni + etcd',
    description: 'Create and operate PostgreSQL 18 clusters with Patroni, etcd, pgBackRest, databases, roles and controlled maintenance.',
    engines: [
      { name: 'PostgreSQL 18.7', role: 'Database engine on every data member' },
      { name: 'Patroni 5.0.0', role: 'Leader election, replication policy, switchover and restart API' },
      { name: 'etcd 3.6.11', role: 'Three-voter distributed consensus store (DCS)' },
      { name: 'pgBackRest 2.60.2', role: 'Full/WAL backups, verification and PITR restore' },
    ],
    image: { src: '/dashboard/postgresql.webp', alt: 'PostgreSQL HA cluster list with status, health, replication and member count' },
    intro: [
      'A Pontria PostgreSQL HA cluster is a three-member **PostgreSQL 18.7 + Patroni 5.0.0** deployment backed by a three-voter **etcd 3.6.11** cluster. Pontria generates TLS certificates, Patroni and etcd configuration, and pgBackRest settings, then applies them over OpenSSH on your verified hosts.',
      'This guide covers the creation wizard, the cluster detail tabs, switchover and restart, databases and roles, configuration tuning, maintenance, and complete deletion.',
    ],
    sections: [
      {
        id: 'requirements',
        title: 'Before you create a cluster',
        blocks: [
          {
            type: 'list',
            items: [
              'At least three verified servers in **Servers**, each with a recent SSH/SFTP diagnostic and Docker Engine + Compose available.',
              'Distinct failure domains (for example `eu-west-a`, `eu-west-b`, `eu-west-c`) when the physical topology is known. Missing or shared domains create plan warnings without blocking creation.',
              'Free PostgreSQL, Patroni REST, etcd client and etcd peer ports on each target host. Ports cannot overlap on the same server.',
              'A declared private network attached to the hosts when servers must reach each other for replication and etcd quorum.',
            ],
          },
          {
            type: 'callout',
            tone: 'note',
            title: 'Open-source engines used',
            text: 'This feature orchestrates PostgreSQL 18.7 (PostgreSQL License), Patroni 5.0.0 (MIT), etcd 3.6.11 (Apache-2.0), and pgBackRest 2.60.2 (MIT). HAProxy 3.2.29 (GPL-2.0-or-later) and PgBouncer 1.26.2 (ISC) provide client endpoints and pooling.',
          },
        ],
      },
      {
        id: 'create',
        title: 'Create a PostgreSQL HA cluster',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open PostgreSQL HA', text: 'Select **PostgreSQL HA** in the sidebar, then click **New PostgreSQL HA cluster**.' },
              { title: 'Name the cluster', text: 'Enter a unique lowercase name (letters, digits, hyphens, underscores, max 63 characters). It identifies the Patroni namespace, Docker volumes, and secrets.' },
              { title: 'Choose the replication policy', text: '**Available (asynchronous)** trades durability for availability. **Balanced (sync)** uses Patroni synchronous mode but can fall back to asynchronous when no eligible standby exists. **Durability first (strict)** blocks writes without an eligible synchronous standby. Set synchronous standby count (1 or 2) and maximum lag before promotion in bytes.' },
              { title: 'Review fencing and resources', text: 'Watchdog defaults to `auto` or `off`. The `required` mode is blocked at preflight in this alpha because no hardware fencing test is certified. Set memory, CPU, and disk per member.' },
              { title: 'Add an optional application database', text: 'Optionally declare an initial database and owner role. Pontria generates the role password and superuser secret, encrypts them with AES-GCM, and generates cluster TLS keys and certificates into encrypted secrets.' },
              { title: 'Place three Patroni data members', text: 'For each member choose a verified server, a stable member name, PostgreSQL port (for example 5432), and Patroni REST port (for example 8008). Member names identify volumes and must not change after creation.' },
              { title: 'Place three etcd voters', text: 'Choose each voter server, name, client port (for example 2379), and peer port (for example 2380). Data placement and etcd placement are configured separately.' },
              { title: 'Preview the plan', text: 'Click **Preview plan**. Review the fingerprint, SHA-256, risks, phases, and blocking prerequisites such as port collisions or missing facts. Tick the confirmation and click **Apply plan**.' },
              { title: 'Follow provisioning', text: 'The worker stages files, validates Compose, applies each node under lock, and waits for etcd quorum, a single primary, and two streaming replicas before creating requested roles and databases and initializing pgBackRest.' },
            ],
          },
          {
            type: 'callout',
            tone: 'warning',
            title: 'If provisioning fails',
            text: 'The cluster stays `provisioning` and the failed operation is shown as readable phases. Click **Restart installation** to requeue failed/skipped steps from the last confirmed point without replaying succeeded steps. If a step is `unknown`, wait for automatic inspection or use **Restart inspection** / **Stop operation**.',
          },
          {
            type: 'callout',
            tone: 'tip',
            title: 'Multi-member on one VPS',
            text: 'Several logical servers can point to the same physical host if every member uses distinct ports. The preflight refuses collisions and the worker isolates nodes by Compose project, container name, receipts, and remote directory while keeping the Patroni scope and pgBackRest stanza at cluster level.',
          },
        ],
      },
      {
        id: 'overview',
        title: 'Read the cluster overview',
        blocks: [
          {
            type: 'p',
            text: 'Open a cluster to see its tabs: **Overview**, **Databases and access**, **Maintenance**, **Configuration**, and **Danger zone** (administrators). The Overview tab shows observed cluster state, health, replication policy, primary server, etcd quorum, last observation, member roles, lag, timeline, and etcd voters.',
          },
          {
            type: 'screenshot',
            src: '/dashboard/postgresql-detail.webp',
            alt: 'PostgreSQL cluster overview with replication strict synchronous, primary pg-prod-1, 3/3 etcd quorum, members and etcd voters',
            caption: 'All state comes from periodic Patroni REST and etcd API observations; stale observations never appear healthy.',
          },
          {
            type: 'steps',
            items: [
              { title: 'Switch over to a replica', text: 'Click **Switchover** on a replica row. In strict synchronous mode, only a replica observed as `sync_standby` is accepted by Patroni; other candidates are blocked during planning. Pontria calls the native Patroni API and waits for a new primary; no forced promotion is used.' },
              { title: 'Restart a member', text: 'Click **Restart** on a member row to call the Patroni API for that member and wait for a healthy topology to return.' },
              { title: 'Handle quorum loss or partition', text: 'If etcd quorum is lost or a partition appears, the cluster is shown degraded or unavailable. Pontria does not force a new quorum from the panel. Restore the network or restart stopped etcd members and confirm a single primary and ledger.' },
            ],
          },
        ],
      },
      {
        id: 'databases',
        title: 'Databases, roles, grants and SQL migrations',
        blocks: [
          {
            type: 'p',
            text: 'Open **Databases and access** to manage databases, roles, grants, credentials, and guarded SQL migrations. The page has three inner tabs: **Databases**, **Roles and secrets**, and **SQL migrations**.',
          },
          {
            type: 'screenshot',
            src: '/dashboard/postgresql-databases.webp',
            alt: 'PostgreSQL databases and access tab showing app_orders database, owner, application access and recent cluster activity',
            caption: 'Databases tab with app_orders owned by app_orders_owner and read access granted to app_orders_reader.',
          },
          {
            type: 'steps',
            items: [
              { title: 'Create a database', text: 'Click **New database**, enter a name, and choose the owner: built-in `postgres`, an existing role, or a new inline owner role with a generated or custom password. The task is queued and its history appears under recent cluster activity.' },
              { title: 'Create roles', text: 'In **Roles and secrets**, click **New role** and set a username and password (generate or custom). Passwords are encrypted as `pg_credential` secrets and never returned by the API.' },
              { title: 'Grant application access', text: 'Open **Manage access** on a database, choose an application role, and select typed privileges: `connect`, `read`, and/or `write`. Pontria also sets `ALTER DEFAULT PRIVILEGES` for future tables owned by the owner. `ALL`, SUPERUSER, CREATEDB, CREATEROLE, REPLICATION, and BYPASSRLS are not granted.' },
              { title: 'Change ownership', text: 'Use **Change owner** with an existing role. Optionally transfer the existing schema and objects; this is refused when the previous owner is `postgres`.' },
              { title: 'Reveal and copy credentials', text: 'Click **Credentials** for a role, confirm your administrator password, and review the audit entry. The response includes the direct primary connection string, `sslmode`, and cluster TLS CA certificate.' },
              { title: 'Rotate a role password', text: 'Rotation is two-step: **stage** generates a pending secret without changing the active password, then **apply** runs `ALTER ROLE ... PASSWORD` with SCRAM and promotes the secret. Initial owner roles update the cluster credential atomically.' },
              { title: 'Delete a database', text: 'Deletion requires an administrator, typing the exact database name, and a recent verified `pg_full` backup. The database becomes `retired`; cluster volumes and roles are not deleted.' },
              { title: 'Run a guarded SQL migration', text: 'Open **SQL migrations**, review the history, and submit a migration. It runs in a single transaction under `SET LOCAL ROLE` as the database owner with a DDL/DML allowlist, rejecting psql meta-commands, `COPY PROGRAM`, functions/DO blocks, role changes, `DROP`, `TRUNCATE`, `GRANT/REVOKE`, comments, and statements over 64 KiB.' },
            ],
          },
        ],
      },
      {
        id: 'configuration',
        title: 'Customize configuration',
        blocks: [
          {
            type: 'p',
            text: 'The **Configuration** tab shows the effective read-only configuration (`configs/patroni.yml` view), the allowed tuning keys with defaults, generated config file previews with secrets masked, and revision history. Secrets, ports, TLS, replication, volumes, and structural settings remain managed by the plan.',
          },
          {
            type: 'screenshot',
            src: '/dashboard/postgresql-configuration.webp',
            alt: 'PostgreSQL configuration tab showing effective JSON configuration, generation badge and Customize button',
            caption: 'Configuration is versioned by generation and tracks author and date in the history.',
          },
          {
            type: 'steps',
            items: [
              { title: 'Click Customize', text: 'Edit only allowed JSON keys, for example DCS `ttl`, `loop_wait`, `retry_timeout`, safe PostgreSQL parameters such as `work_mem`, or similar Redis/Sentinel settings.' },
              { title: 'Preview the plan', text: 'Pontria validates the JSON, shows the planned changes and warns when a parameter requires a PostgreSQL restart (for example a `postmaster` parameter).' },
              { title: 'Apply and reload or restart', text: 'The worker applies PostgreSQL settings through Patroni `GET/PATCH /config` on the leader and `POST /reload` (SIGHUP) on all members. Use **Reload configuration** for supported hot changes or **Restart this member** for postmaster parameters. Removing a key restores its default.' },
            ],
          },
        ],
      },
      {
        id: 'maintenance',
        title: 'Maintenance, replicas and rotations',
        blocks: [
          {
            type: 'screenshot',
            src: '/dashboard/postgresql-maintenance.webp',
            alt: 'PostgreSQL maintenance tab showing add replica form, internal credentials rotation and PKI rotation sections',
            caption: 'Maintenance actions create reviewed plans and verify cluster health after each step.',
          },
          {
            type: 'steps',
            items: [
              { title: 'Add a fourth replica', text: 'In **PostgreSQL topology**, choose a free server, member name (for example `pg-4`), PostgreSQL port, and Patroni port, then click **Preview add**. Only the new node certificate is signed; existing containers and volumes are untouched. The worker uses host networking, joins existing etcd, and lets Patroni bootstrap from the primary.' },
              { title: 'Remove a replica', text: 'Removal from 4 to 3 members is allowed only for an observed replica (never the primary) and requires a recent verified `pg_full` backup. The container is removed while the `pgdata` volume is retained; etcd quorum and remaining identities are verified.' },
              { title: 'Rotate internal credentials', text: 'Select targets (superuser, replication, Patroni REST, health, backup), type the exact cluster name, and prepare the rotation. Stage generates pending secrets; apply rolls PostgreSQL members one at a time, primary last, and verifies quorum and health. Rotation of `health` is refused while active PgBouncer pools use that password.' },
              { title: 'Rotate PKI', text: 'For clusters whose CA or certificates need renewal, PKI rotation deploys old+new CA trust, then new node certificates with double trust, then removes the old CA, restarting one node at a time and checking health between stages.' },
              { title: 'Replace an etcd voter', text: 'Use the dedicated consensus replacement workflow (administrator, exact cluster name, recent verified backup). It requires the other two voters healthy, removes the old member, adds the replacement as a learner, waits for sync, promotes it, and confirms three non-learner voters.' },
              { title: 'Retire without deleting data', text: 'Non-destructive retirement stops containers without removing named volumes and requires a recent verified backup. Volumes stay inventoried as `retain` and can be purged later through a separate administrator-approved purge request.' },
            ],
          },
          {
            type: 'callout',
            tone: 'warning',
            title: 'Do not remove volumes to repair a cluster',
            text: 'Volumes `ha-pg-<cluster>-<member>-pgdata`, `-etcd`, and `-pgbackrest` hold data and WAL history. Reapplying the same plan lets Patroni reuse its volume and DCS state. Never run `docker compose down -v` or prune on cluster hosts.',
          },
        ],
      },
      {
        id: 'danger',
        title: 'Danger zone: permanently delete a cluster',
        blocks: [
          {
            type: 'p',
            text: 'Administrators see a **Danger zone** tab. Deleting a cluster permanently stops its containers, removes its project Docker volumes (including pgBackRest volumes), releases port reservations, marks the cluster `deleted`, and frees its name. In this alpha, complete deletion is one confirmed action and does not require a prior backup or double approval; any queued or waiting operation is canceled.',
          },
          {
            type: 'screenshot',
            src: '/dashboard/postgresql-danger.webp',
            alt: 'PostgreSQL danger zone tab with exact cluster name confirmation field and Delete cluster button',
            caption: 'Destructive deletion requires typing the exact cluster name. Prefer non-destructive retirement when you may need the data.',
          },
          {
            type: 'callout',
            tone: 'warning',
            text: 'Reserve full deletion for disposable or tested environments, or when you have an external verified backup. For anything important, take a verified pgBackRest backup first and consider retiring the cluster with volumes retained.',
          },
        ],
      },
      {
        id: 'limits',
        title: 'Limits of this alpha',
        blocks: [
          {
            type: 'list',
            items: [
              'No standalone mode is offered in this version; clusters always have three Patroni data members (optionally four after adding a replica) and three etcd voters.',
              '`watchdogMode=required` is blocked at preflight; no hardware fencing anti-split-brain claim is made.',
              'etcd membership changes are not applied through `cluster.apply`; use the dedicated consensus replacement workflow when two voters are healthy.',
              'Recovery time and RPO numbers from the lab use Patroni `ttl=30`, `loop_wait=10` and are not universal guarantees.',
              'Backup and restore procedures rely on pgBackRest and are documented in [Backups and restores](/docs/operations/backups).',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'redis',
    title: 'Redis HA with Sentinel and TLS',
    navTitle: 'Redis · Sentinel + TLS',
    description: 'Create and operate Redis 8 primary/replica clusters with three Sentinel voters, TLS, typed ACLs, and controlled failover.',
    engines: [
      { name: 'Redis 8.4.10', role: 'Primary and replica data nodes' },
      { name: 'Redis Sentinel', role: 'Quorum, master discovery and controlled failover' },
      { name: 'OpenSSL', role: 'Cluster CA and per-node TLS certificates' },
    ],
    image: { src: '/dashboard/redis.webp', alt: 'Redis HA cluster list with health, status and member counts' },
    intro: [
      'A Pontria Redis HA cluster runs **Redis 8.4.10** with one primary, two replicas, and three independent **Sentinel** processes. TLS is enabled on data nodes, replication, and Sentinels, with separate ACLs for admin, replication, Sentinel, and client access.',
      'This guide explains cluster creation, observed state, controlled Sentinel failover, typed ACL users, credential reveal and rotation, configuration, and maintenance.',
    ],
    sections: [
      {
        id: 'requirements',
        title: 'Before you create a cluster',
        blocks: [
          {
            type: 'list',
            items: [
              'Three verified servers with recent SSH/SFTP diagnostics and Docker Engine + Compose.',
              'Distinct failure domains when the topology is known; missing or shared domains produce warnings without blocking creation.',
              'Unique Redis TLS ports and Sentinel TLS ports on each host. A Sentinel port cannot equal the Redis port on the same server.',
              'A declared private network when nodes and Sentinels communicate over private addresses.',
            ],
          },
          {
            type: 'callout',
            tone: 'warning',
            title: 'Asynchronous replication',
            text: 'Redis replication is asynchronous. Acknowledged writes can be lost during a failover in production; no RPO 0 is guaranteed. Redis Cluster sharding is not offered in this version, and the Redis proxy is disabled — clients use native Sentinel discovery.',
          },
        ],
      },
      {
        id: 'create',
        title: 'Create a Redis Sentinel cluster',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open Redis HA', text: 'Select **Redis HA** in the sidebar, then click **New Redis cluster**.' },
              { title: 'Set identity', text: 'Enter a unique cluster name, the unique **Primary set name** used by Sentinel, the initial primary member, and the client ACL user (for example `app`).' },
              { title: 'Choose memory and persistence', text: 'Set `maxmemoryMiB` and container memory with a mandatory margin. Choose persistence: AOF `everysec`/`always`/`no` plus RDB, or RDB only. Choose eviction policy: `noeviction` rejects writes at max memory; other policies can evict keys.' },
              { title: 'Configure write safety and quorum', text: 'Set `min-replicas-to-write`, `min-replicas-max-lag`, and Sentinel quorum (default 2 of 3).' },
              { title: 'Place Redis nodes', text: 'Choose three verified servers, member names, and Redis TLS ports for the primary and replicas.' },
              { title: 'Place Sentinels', text: 'Choose three Sentinel servers, names, and TLS ports. Sentinels can share hosts with Redis nodes provided ports are distinct.' },
              { title: 'Preview and apply', text: 'Click **Preview plan**. The plan highlights asynchronous replication and resource risks. Confirm and apply; the worker stages `redis.conf`, `users.acl`, `sentinel.conf`, and certificates, then waits for one primary, two streaming replicas, and three healthy Sentinels agreeing on the master.' },
            ],
          },
          {
            type: 'callout',
            tone: 'note',
            title: 'What is generated for you',
            text: 'Pontria creates a cluster CA and per-node TLS certificates with SANs for names and private IPs, Redis ACLs (`admin`, `replica`, `sentinel`, and the client user that cannot run dangerous commands such as `FLUSHALL`, `CONFIG`, `ACL`, `SHUTDOWN`), and Sentinel passwords. All secrets are stored encrypted and resolved only by the worker.',
          },
        ],
      },
      {
        id: 'overview',
        title: 'Observe cluster health and fail over',
        blocks: [
          {
            type: 'p',
            text: 'The cluster detail page has **Overview**, **Redis access**, **Maintenance**, and **Configuration** tabs. The worker observes each node with `ROLE` and `INFO replication` and each Sentinel with `get-master-addr-by-name` and `CKQUORUM` over TLS.',
          },
          {
            type: 'screenshot',
            src: '/dashboard/redis-detail.webp',
            alt: 'Redis cluster overview showing primary, Sentinel quorum, async replication warning, nodes with roles and lag, and Sentinels',
            caption: 'Overview shows primary server, Sentinel quorum and agreement, memory/eviction, async warning, node roles, lag, and Sentinel health.',
          },
          {
            type: 'steps',
            items: [
              { title: 'Run a controlled Sentinel failover', text: 'Click **Controlled Sentinel failover**. Pontria first checks a single primary, Sentinel quorum, Sentinel agreement, and at least one streaming replica, then runs `SENTINEL FAILOVER <master-set>` on a reachable Sentinel and waits for one new primary. Sentinel picks the promoted replica; Pontria never sends `REPLICAOF NO ONE`.' },
              { title: 'Reintegrate an old primary', text: 'If an old primary returns as an isolated master while Sentinel has quorum and a clear designated master, the worker inspects it, issues `REPLICAOF <master>` and `CONFIG REWRITE` via the admin ACL, and persists the role for restarts. Without clear quorum/agreement, no reconfiguration is attempted.' },
              { title: 'Understand partitions', text: '`min-replicas-to-write` and `min-replicas-max-lag` limit writes on an isolated primary. A Sentinel majority failure triggers no promotion; restoring the majority allows native failover. Data volumes `ha-rd-<cluster>-<member>-data` and `...-sentinel` preserve state and Sentinel config.' },
            ],
          },
        ],
      },
      {
        id: 'access',
        title: 'Manage Redis ACL users and credentials',
        blocks: [
          {
            type: 'p',
            text: 'Open **Redis access** to create typed ACL users, reveal client credentials after admin re-authentication, rotate secrets, and delete users from all data nodes.',
          },
          {
            type: 'screenshot',
            src: '/dashboard/redis-databases.webp',
            alt: 'Redis access tab with ACL user list, typed policy, key pattern, status and actions',
            caption: 'ACL users use typed policies and bounded key patterns; changes are applied to every data node and saved with ACL SAVE.',
          },
          {
            type: 'steps',
            items: [
              { title: 'Create an ACL user', text: 'Click **New ACL user**, enter a username, choose a typed policy (`read_only`, `read_write`, or `write_only`), set a bounded key pattern such as `app:*`, and generate or set a password. Pontria applies it on all nodes and runs `ACL SAVE`; future cluster members include it in the regenerated `users.acl`.' },
              { title: 'Reveal client credentials', text: 'Click **Credentials**, confirm your administrator password (audited), and copy the Redis user/password, direct primary URI, Sentinel TLS addresses, primary set name, and cluster CA certificate. Use TLS verification with the cluster CA; never disable certificate checks.' },
              { title: 'Rotate or delete a user', text: '**Rotate secret** replaces the password hash on all nodes and invalidates the old password. **Delete** removes the ACL user from all data nodes after typing the exact username; this is irreversible.' },
            ],
          },
          {
            type: 'code',
            code: 'redis-cli --tls --cacert ca.crt --cert node.crt --key node.key \\\n  -h <sentinel> -p <sentinelPort> -a <sentinelPassword> \\\n  SENTINEL get-master-addr-by-name <master-set>',
            caption: 'Native Sentinel discovery example · use the endpoints and CA from the Redis access tab',
          },
        ],
      },
      {
        id: 'configuration',
        title: 'Tune Redis and Sentinel configuration',
        blocks: [
          {
            type: 'p',
            text: 'The **Configuration** tab exposes the effective configuration in read-only mode and allows a validated JSON customization of allowed Redis and Sentinel keys. Changing settings creates a `cluster.config` plan and a revision entry.',
          },
          {
            type: 'steps',
            items: [
              { title: 'Customize allowed keys', text: 'Click **Customize** and edit keys such as `redis.timeout` or `sentinel.down-after-milliseconds`. Secrets, ports, TLS, persistence, eviction, write safety, replication, and structural keys are rejected.' },
              { title: 'Preview and apply', text: 'Preview the plan to see planned changes. The worker applies Redis changes with `CONFIG SET` and `CONFIG REWRITE` on each data node and Sentinel changes with `SENTINEL SET` and `SENTINEL FLUSHCONFIG` — all hot, without restarting data containers.' },
            ],
          },
          {
            type: 'screenshot',
            src: '/dashboard/redis-configuration.webp',
            alt: 'Redis configuration tab showing effective configuration JSON, generation, Customize button, and settings history',
            caption: 'Configuration history records generation, author, date, and applied settings.',
          },
        ],
      },
      {
        id: 'maintenance',
        title: 'Maintenance, rotations and replacement',
        blocks: [
          {
            type: 'screenshot',
            src: '/dashboard/redis-maintenance.webp',
            alt: 'Redis maintenance tab with internal credential rotation, Sentinel replacement and cluster retirement controls',
            caption: 'Maintenance actions create durable tasks and require a recent verified Redis RDB backup where applicable.',
          },
          {
            type: 'steps',
            items: [
              { title: 'Rotate internal credentials', text: 'Choose targets among `admin`, `replica`, `sentinel`, `sentinel-node`, and `client`, type the exact cluster name, and stage the rotation. Apply adds new ACL hashes without removing old ones, verifies them everywhere, updates `masterauth` and Sentinel auth, recreates only Sentinel services when needed, then removes old hashes and confirms the old secrets are refused. Redis data containers are not restarted.' },
              { title: 'Replace a Sentinel voter', text: 'Requires the other two Sentinels healthy, quorum/agreement, and healthy Redis data. The task deploys the replacement Sentinel pointing at the current primary, waits for quorum, agreement, and peer discovery across all three, then removes the old Sentinel container while preserving volumes.' },
              { title: 'Retire or purge', text: 'Non-destructive retirement requires a recent verified `redis_rdb` backup and no active/blocked operation, stops containers without `-v`, and retains volumes. Full deletion or volume purge is a separate explicit administrator action with exact name confirmation; foreign and other cluster volumes are always preserved.' },
            ],
          },
          {
            type: 'callout',
            tone: 'warning',
            title: 'No Redis PITR',
            text: 'Redis backups produce encrypted RDB snapshots (`redis_rdb`) with checksum verification. There is no point-in-time recovery for Redis; RPO is the last snapshot. Do not delete volumes or run `docker compose down -v` to fix a cluster.',
          },
        ],
      },
      {
        id: 'limits',
        title: 'Limits of this alpha',
        blocks: [
          {
            type: 'list',
            items: [
              'Asynchronous replication only; no RPO 0 guarantee.',
              'No Redis Cluster sharding and no Redis proxy; clients discover the primary through native Sentinel.',
              'Scheduled Redis backups depend on the control-plane worker; local autonomous timer is only available for PostgreSQL pgBackRest.',
              'Sentinel and ACL operations require healthy quorum and encryption secrets; never force a promotion manually during quorum loss.',
            ],
          },
        ],
      },
    ],
  },
]
