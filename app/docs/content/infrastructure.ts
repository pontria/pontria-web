import type { DocPage } from './types'

export const infrastructurePages: DocPage[] = [
  {
    slug: 'servers',
    title: 'Servers and SSH inventory',
    description: 'Manage Linux hosts, verify OpenSSH fingerprints, install Docker and Compose, rotate keys, and inspect live usage.',
    engines: [
      { name: 'OpenSSH', role: 'Key-only transport, host key verification, typed remote actions' },
      { name: 'SFTP', role: 'Private file staging and verification transfers' },
      { name: 'Docker Engine + Compose', role: 'Required runtime for deployments and clusters' },
    ],
    image: { src: '/dashboard/servers.webp', alt: 'Servers inventory list with SSH status, Docker availability and host actions' },
    intro: [
      'The **Servers** screen is the inventory of Linux hosts managed by this workspace. Each host stores its SSH route, public key, fingerprint, failure domain, network attachment, observations, and diagnostics.',
      'Pontria does not install an agent on hosts. The worker connects over OpenSSH and SFTP with the panel key, and remote operations use a fixed typed command allowlist.',
    ],
    sections: [
      {
        id: 'inventory',
        title: 'Read the inventory',
        blocks: [
          {
            type: 'screenshot',
            src: '/dashboard/servers.webp',
            alt: 'Pontria Servers page listing hosts and their connection status',
            caption: 'The list shows each host, its SSH and Docker state, failure domain, network, and actions.',
          },
          {
            type: 'list',
            items: [
              '**SSH status**: `Connected`, `Stale observation`, `Refused or unreachable`, `Host key not verified`, `SSH access disabled`, or `Unknown`.',
              '**SFTP transfer**: `Transfer verified` or failure details from the last verification read.',
              '**Docker**: `Available` with version, `Missing`, or `Unavailable`; Compose is checked alongside Docker.',
              '**Failure domain and network**: shown when configured and used by HA placement and network diagnostics.',
            ],
          },
        ],
      },
      {
        id: 'add',
        title: 'Add a server',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Click Add server', text: 'Open **Servers** and click **Add server**.' },
              { title: 'Enter name, address and port', text: 'Use an IP address or hostname without `http://` or `https://`. The SSH port defaults to 22. The allowed network is inferred from the resolved address.' },
              { title: 'Set the dedicated SSH account', text: 'Enter the account the panel should use. Use a dedicated account with a restorable emergency access path (for example provider console with a separate admin account).' },
              { title: 'Choose the SSH path', text: 'Select **Direct**, **Private network**, or **Via bastion**. A bastion must already have a verified host key in the same workspace.' },
              { title: 'Set advanced HA options', text: 'Optionally enter a logical failure domain such as `eu-west-a`. Distinct values are required for HA cluster nodes; standalone hosts may leave it empty.' },
              { title: 'Save the server', text: 'Click **Create server**. You are taken to the server page to finish SSH trust.' },
            ],
          },
          {
            type: 'callout',
            tone: 'note',
            text: 'If a server with the same address and port already exists in the workspace, Pontria shows **Server already present** but still allows saving, for example for a lab test.',
          },
        ],
      },
      {
        id: 'trust',
        title: 'Establish SSH trust and prerequisites',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Copy the panel public key', text: 'Use the copy button next to **Panel public key** on the server page.' },
              { title: 'Install it on the host', text: 'Add the key to `~/.ssh/authorized_keys` of the dedicated account. Keep `.ssh` at 700 and `authorized_keys` at 600.' },
              { title: 'Click Verify and connect', text: 'Pontria opens an SSH session and reads a fixed system file over SFTP. On the first successful exchange it stores the host fingerprint and checks it on every later session.' },
              { title: 'Let Pontria install Docker if allowed', text: 'If Docker or Compose is missing and the account is root or has passwordless `sudo -n`, Pontria uses the distribution package manager. Otherwise install them manually or use **Install Docker and Compose** after granting permissions.' },
              { title: 'Pin a fingerprint manually when required', text: 'Open **Manual fingerprint verification (advanced)** to paste the Ed25519 host public key and `SHA256:` fingerprint obtained from a trusted server console before any connection.' },
            ],
          },
          {
            type: 'code',
            code: 'cat /etc/ssh/ssh_host_ed25519_key.pub\nssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub',
            caption: 'Trusted server console · collect the Ed25519 host key and fingerprint',
          },
          {
            type: 'callout',
            tone: 'warning',
            title: 'Verify fingerprint changes out of band',
            text: 'If the fingerprint changes unexpectedly, verify it from the server console or provider before replacing the approved fingerprint. An unexpected key may indicate a rebuilt host or a man-in-the-middle attempt.',
          },
        ],
      },
      {
        id: 'details',
        title: 'Server details, diagnostics and live usage',
        blocks: [
          {
            type: 'screenshot',
            src: '/dashboard/server-detail.webp',
            alt: 'Server details page showing SSH connection, system facts, Docker version and live usage',
            caption: 'The details page collects the latest observation and exposes testing, key, and deletion actions.',
          },
          {
            type: 'p',
            text: 'A verified host page shows the observed operating system, architecture, CPU count, memory, free disk, Docker and Compose versions, network address, observed listening ports, and containers. The **Usage** panel streams CPU, memory, download, and upload while the page is open and visible.',
          },
          {
            type: 'list',
            items: [
              'Live usage is read from `/proc` over SSH without installing an agent and without storing samples. Leaving the page, changing server, or hiding the tab stops collection.',
              'Only operators and administrators see usage. A periodic diagnostic is not triggered by opening the usage panel.',
              'After an SFTP interruption, run a read-only diagnostic before any mutation.',
            ],
          },
        ],
      },
      {
        id: 'security',
        title: 'Security, keys and removal',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Rotate the SSH key', text: 'Prepare a new key and add it to the host, test it in an independent session, remove the old entry from `authorized_keys`, then confirm rotation in Pontria. The worker verifies the new key works and the old key is rejected before revoking it in the vault.' },
              { title: 'Disable access', text: '**Disable access** suspends diagnostics and starts controlled withdrawal. The state remains pending until the worker observes that the key was removed from the host and rejected; the private secret is then deleted from the vault.' },
              { title: 'Regenerate an access key', text: 'After removal, click **Regenerate access key** to create a new identity, then install the new public key and click **Verify and connect**.' },
              { title: 'Delete a server', text: 'Deletion removes the connection, observations, diagnostics, and SSH secrets from the panel. It is refused while a deployment, volume, cluster, voter, access point, bastion, or running diagnostic still uses the host. Remote commands are not run automatically: remove the public key from `authorized_keys` yourself.' },
            ],
          },
          {
            type: 'callout',
            tone: 'warning',
            text: 'Keep an emergency access path independent from Pontria, such as provider console access with a separate admin account. Never remove your only way into a production host.',
          },
        ],
      },
    ],
  },
  {
    slug: 'networks',
    title: 'Networks and diagnostics',
    description: 'Declare existing or overlay CIDR ranges, allowed access endpoints, and diagnose overlaps, shared failure domains, and reserved ports.',
    image: { src: '/dashboard/networks.webp', alt: 'Networks page listing CIDR ranges, type, attached servers and allowed access points' },
    intro: [
      'Networks describe the private address ranges used to reach managed servers and access points. They help Pontria validate SSH paths, proxy placement, and cluster node isolation.',
      'Networks are declarative: Pontria records the range and endpoints you declare, then checks them against host observations and reservations.',
    ],
    sections: [
      {
        id: 'create',
        title: 'Create a network',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open Networks', text: 'Select **Networks** in the sidebar and click **Add network**.' },
              { title: 'Enter a name and CIDR', text: 'Provide a network name and an IPv4 or IPv6 CIDR range. The CIDR cannot be changed after creation.' },
              { title: 'Choose the type', text: 'Pick **Existing network** for an SSH subnet, LAN, or routed range, or **Overlay network** for an internal mesh such as NetBird, WireGuard, or Tailscale used between servers.' },
              { title: 'Declare allowed endpoints', text: 'Enter allowed addresses and ports separated by commas, for example `10.20.0.11:5432, 10.20.0.11:6432`. These document which endpoints access points may use.' },
              { title: 'Save the network', text: 'Click **Create network**. Attach servers to the network from their settings or the network detail view, then run diagnostics.' },
            ],
          },
          {
            type: 'screenshot',
            src: '/dashboard/networks.webp',
            alt: 'Networks list with CIDR, type, attached servers and declared access points',
            caption: 'Each network row shows its type, CIDR, number of servers, and declared access points.',
          },
        ],
      },
      {
        id: 'diagnose',
        title: 'Run network diagnostics',
        blocks: [
          {
            type: 'p',
            text: 'Open a network and click **Diagnose**. The diagnostic checks the topology and reports warnings without changing anything.',
          },
          {
            type: 'list',
            items: [
              'Overlapping CIDR ranges between networks.',
              'Servers with stale observations, unverified host keys, disabled SSH access, or missing network attachment.',
              'Shared or missing failure domains that reduce HA separation.',
              'Reserved ports and port collisions between members.',
              'Declared allowed access points and endpoints.',
              'Pairwise latency is shown as **Not measured by the worker** — the current alpha does not measure it.',
            ],
          },
          {
            type: 'callout',
            tone: 'tip',
            text: 'Use one failure domain per host when you can. When failure domains are missing or shared, plans warn you about correlated failure even if the topology is not known to Pontria.',
          },
        ],
      },
    ],
  },
  {
    slug: 'deployments',
    title: 'Docker deployments',
    description: 'Deploy catalog tools or custom stateless services, review plans, open tools over SSH tunnels, and manage retained volumes.',
    engines: [
      { name: 'Docker Engine + Compose', role: 'Isolated project per deployment' },
      { name: 'OpenSSH + SFTP', role: 'Private Compose staging and SSH tunnel access' },
      { name: 'Uptime Kuma, Adminer, pgAdmin 4, pgweb, Gotify, Databasus', role: 'Pinned catalog templates' },
    ],
    image: { src: '/dashboard/deployments.webp', alt: 'Deployments list with service status, templates and operations' },
    intro: [
      'The **Deployments** screen runs stateless Docker services on verified hosts. You can deploy six pinned open-source tools from the catalog or define a custom stateless image, then apply changes through an immutable plan.',
      'Each deployment gets an isolated Compose project named `ha-svc-<id>`, a reserved published port, typed variables, vault-encrypted secrets, and its own operation log.',
    ],
    sections: [
      {
        id: 'catalog',
        title: 'Choose what to deploy',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open Deployments and click Deploy', text: 'The popover offers **From a template** and **Custom**.' },
              { title: 'Pick a template', text: 'Search the catalog by name, purpose, or category. Each template shows its pinned image tag and digest, license, source, required variables and secrets, default port, and volume.' },
              { title: 'Or choose Custom', text: 'For a custom stateless service, enter the name, target server, Docker image reference, internal port, optional published port, bind address, and optional retained named volume.' },
              { title: 'Configure variables and secrets', text: 'Catalog fields validate formats such as email, PostgreSQL URL, booleans, patterns, and lengths. Secrets are encrypted with AES-256-GCM and never returned after creation. In edit mode, leaving a secret empty keeps the existing reference.' },
              { title: 'Set access mode', text: 'The default bind address is `127.0.0.1` (**SSH tunnel (loopback)**). Choosing `0.0.0.0` (**Network (all interfaces)**) shows an explicit warning that firewall and TLS/authentication are your responsibility.' },
            ],
          },
          {
            type: 'table',
            head: ['Catalog template', 'Typical use', 'Ports / notes'],
            rows: [
              ['Uptime Kuma 2.5.13', 'Self-hosted uptime monitoring', 'Web UI; pinned digest; MIT'],
              ['Adminer 6.3.4', 'Quick database administration UI', 'Web UI; Apache-2.0 / GPL-2.0'],
              ['pgAdmin 4 9.20.0', 'PostgreSQL admin and query tool', 'Requires admin password (Generate button available)'],
              ['pgweb 0.17.0', 'Browser PostgreSQL client', 'Requires a secret PostgreSQL URL'],
              ['Gotify 3.2.0', 'Push notifications', 'Requires admin password'],
              ['Databasus 3.87.0', 'Database backup management', 'Web UI; Apache-2.0'],
            ],
          },
        ],
      },
      {
        id: 'plan',
        title: 'Preview and apply the plan',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Click Preview plan', text: 'Pontria runs preflight checks, reserves the port, and generates a plan with SHA-256 fingerprint, generation, 15-minute expiration, diff, risks, and blocking prerequisites.' },
              { title: 'Review the plan', text: 'Verify the target server, image digest, ports, bind address, volume, variables, and warnings. Confirmation is disabled while a blocking prerequisite exists.' },
              { title: 'Confirm and apply', text: 'Tick the confirmation box and click **Apply plan**. The worker transfers a private Compose file via SFTP, writes secrets as placeholders until staging, validates with `docker compose config`, and applies under a remote `flock`.' },
              { title: 'Follow the operation', text: 'The compact tracker shows state, progress, current step, follow/pause controls, and a redacted event log streamed over SSE with polling fallback.' },
            ],
          },
          {
            type: 'screenshot',
            src: '/dashboard/deployment-detail.webp',
            alt: 'Deployment detail with state badges, declared configuration, retained volume and SSH tunnel instructions',
            caption: 'Deployment details show observed state, access instructions, declared configuration, recent operations, and retained volumes.',
          },
          {
            type: 'callout',
            tone: 'note',
            title: 'Idempotent applies',
            text: 'Applying the same configuration again does not recreate the container. Changing the published port re-reserves the port and recreates the container inside the same project. Secrets are resolved only in the worker at stage time and never appear in plans, events, logs, or artifacts.',
          },
        ],
      },
      {
        id: 'manage',
        title: 'Access, edit, remove and purge',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open the tool', text: 'On a loopback deployment, use **Open tool** and copy the SSH tunnel command. The command includes the SSH port and `-J` when a bastion is needed. For `0.0.0.0`, use the direct `http://<server-address>:<port>` URL.' },
              { title: 'Edit the deployment', text: 'Click **Edit deployment**, change configuration, and preview a new plan. For catalog tools, empty secret fields keep existing secret references.' },
              { title: 'Prepare removal', text: 'Click **Prepare removal** to create a `service.remove` plan with `drainService` then `releasePort`. `docker compose down` removes containers and the project network without `-v`, so named volumes remain on the host and in inventory with lifecycle `retain`.' },
              { title: 'Purge retained volumes', text: 'A removed deployment with retained volumes shows **Retained volumes**. Purge is available to administrators, requires typing the exact deployment name, and runs a typed SSH action that refuses if any project container still exists and only removes volumes under the deployment prefix.' },
              { title: 'Delete from list', text: '**Delete from list** permanently removes the deployment entry and frees its name once the deployment is `deleted`, all its volumes are purged, no operation is active or blocked, and no purge is queued or running. Audit and operation history remain.' },
            ],
          },
          {
            type: 'callout',
            tone: 'warning',
            title: 'Containers do not survive a custom image removal?',
            text: 'Named volumes are always retained through removal unless you explicitly purge them. Never use `docker compose down -v` or `docker volume prune` on a host to reclaim space; it can destroy cluster and deployment data.',
          },
        ],
      },
      {
        id: 'recovery',
        title: 'Recovery and troubleshooting',
        blocks: [
          {
            type: 'list',
            items: [
              'If the worker stops mid-mutation, restart Pontria and let read-only inspection decide whether the step succeeded, must be replayed, or remains blocked. Do not delete locks or the database.',
              'Staged receipts remain under `~/.ha-manager/services/<serviceId>/receipts/` in the private SSH account on the host.',
              'A `docker compose up` failure is reported as a definitive error with an actionable message, without blind retries.',
              'To roll back a configuration, create a new plan with the previous specification. Do not replay a promotion or a data deletion.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'imports',
    title: 'Read-only import',
    description: 'Inventory existing containers and volumes on a host over SSH without modifying or adopting anything.',
    engines: [
      { name: 'OpenSSH', role: 'Runs the fixed read-only Docker inspection action' },
      { name: 'Docker Engine', role: 'Listed containers and volumes (read only)' },
    ],
    image: { src: '/dashboard/imports.webp', alt: 'Import page with server selector and read-only scan explanation' },
    intro: [
      'The **Import** screen helps you see what already runs on a server before bringing it under Pontria management. It never writes to the host and never adopts a resource automatically.',
      'The typed remote action allows only read-only Docker commands (`ps -a`, `volume ls`). SSH keys are decrypted briefly and cleared after the observation.',
    ],
    sections: [
      {
        id: 'scan',
        title: 'Run a read-only scan',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open Import', text: 'Select **Import** in the sidebar.' },
              { title: 'Select a server', text: 'Choose a server with a verified, active SSH connection, a fresh diagnostic, and a network attachment. If the fingerprint is unverified or SSH access is disabled, the page explains what to fix and links to the server details.' },
              { title: 'Click Scan read-only', text: 'Pontria runs `importObserve` over SSH and returns the report.' },
              { title: 'Review the report', text: 'The report shows network and SSH reachability, observation freshness, container count by type (`postgresql`, `redis`, `etcd`, `sentinel`, `proxy`, `container`), inactive containers, observed volumes, and conflicts with managed resource names.' },
            ],
          },
          {
            type: 'screenshot',
            src: '/dashboard/imports.webp',
            alt: 'Import page showing server selection and read-only scan status',
            caption: 'If prerequisites are missing, the warning explains why scanning is unavailable without changing the host.',
          },
          {
            type: 'callout',
            tone: 'note',
            title: 'Unmanaged and external',
            text: 'Every observed resource is marked `ownership=external`, `lifecycle=unmanaged`, and `applySupported=false`. Conflicts with existing Pontria resource names or volumes are reported, not resolved. Moving an imported resource under management requires a separate explicit plan.',
          },
        ],
      },
    ],
  },
]
