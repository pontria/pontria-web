import { APP_REPO_URL, RELEASE_VERSION } from '../../site-config'
import type { DocPage } from './types'

export const getStartedPages: DocPage[] = [
  {
    slug: 'install',
    title: 'Install Pontria with Docker Compose',
    description: 'Run the self-hosted control plane with Docker Compose, create the first administrator, and verify the service.',
    engines: [
      { name: 'Docker Engine', role: 'Builds and runs the control plane container' },
      { name: 'Docker Compose', role: 'Starts the single-container stack' },
      { name: 'SQLite + Prisma', role: 'Embedded database under /data' },
      { name: 'Better Auth', role: 'Session-based administrator login' },
    ],
    image: { src: '/dashboard/overview.webp', alt: 'Pontria overview after installation with resource counts, cluster health and alerts' },
    intro: [
      'Pontria runs as a single self-hosted container that serves the web console, the versioned Hono API, and the operation worker. Its state lives in one persistent `/data` volume containing the SQLite database, encrypted secrets, and local backups.',
      'This tutorial installs Pontria on a Linux host with Docker Engine and Docker Compose, then verifies readiness and creates the first administrator.',
    ],
    sections: [
      {
        id: 'requirements',
        title: 'Before you start',
        blocks: [
          {
            type: 'list',
            items: [
              'A Linux host with Docker Engine and Docker Compose v2 installed.',
              'A checkout of the Pontria application repository.',
              'Outbound SSH access from the control plane to the Linux servers you want to manage.',
              'For remote access: an HTTPS reverse proxy in front of port `3000`. Keep Pontria on loopback or a private network until the proxy is ready.',
            ],
          },
          {
            type: 'callout',
            tone: 'note',
            title: 'What happens to your infrastructure if the panel stops?',
            text: 'PostgreSQL (Patroni + etcd), Redis (Sentinel), HAProxy, and PgBouncer keep running on the managed hosts. The local pgBackRest timer also keeps taking PostgreSQL backups. Restarting Pontria lets the worker observe the real state before any mutation.',
          },
        ],
      },
      {
        id: 'prepare',
        title: 'Prepare the image and environment',
        blocks: [
          {
            type: 'p',
            text: 'Clone the repository, then copy the release environment template to a private file at the repository root. You can either build the image locally or pin a published GHCR image digest.',
          },
          {
            type: 'code',
            code: 'git clone ' + APP_REPO_URL + ' pontria\ncd pontria\ncp infra/release/release.env.example .env.release',
            caption: 'Shell · repository root',
          },
          {
            type: 'p',
            text: 'The optional local build uses `infra/control-plane/Dockerfile` and produces a non-root image named `pontria:local`.',
          },
          {
            type: 'code',
            code: 'docker build -f infra/control-plane/Dockerfile -t pontria:local .',
            caption: 'Shell · build the control plane image',
          },
        ],
      },
      {
        id: 'configure',
        title: 'Configure the control plane',
        blocks: [
          {
            type: 'p',
            text: 'Open `.env.release` and set the required values. Secrets must be generated independently and never committed to Git.',
          },
          {
            type: 'table',
            head: ['Variable', 'What to enter'],
            rows: [
              ['`HA_MANAGER_IMAGE`', 'Use the public release image by default. Set to `pontria:local` for a local build, or pin the published digest.'],
              ['`BETTER_AUTH_URL`', 'Exact public origin of the panel, for example `https://pontria.example.com`. Use HTTPS behind a reverse proxy.'],
              ['`BETTER_AUTH_SECRET`', 'At least 32 random bytes. The `_FILE` variant is supported.'],
              ['`HA_MASTER_KEY`', '32 random bytes encoded in base64. Store it separately from `/data` and from backups.'],
              ['`HA_BOOTSTRAP_TOKEN`', 'One-time token for the first administrator setup. Remove it after setup.'],
            ],
          },
          {
            type: 'code',
            code: 'openssl rand -base64 32   # BETTER_AUTH_SECRET\nopenssl rand -base64 32   # HA_MASTER_KEY\nopenssl rand -hex 32      # HA_BOOTSTRAP_TOKEN',
            caption: 'Shell · generate independent values',
          },
          {
            type: 'callout',
            tone: 'warning',
            title: 'Keep the master key outside /data',
            text: '`HA_MASTER_KEY` encrypts the vault that contains SSH keys, cluster credentials, backup keys, and stored secrets. Without it, a copy of `/data` cannot be recovered.',
          },
        ],
      },
      {
        id: 'start',
        title: 'Start and verify the service',
        blocks: [
          {
            type: 'p',
            text: 'Start the Compose stack, then check that the readiness endpoint reports SQLite and the worker as ready. The liveness endpoint only checks that the HTTP process is running.',
          },
          {
            type: 'code',
            code: 'docker compose -f infra/release/compose.yaml --env-file .env.release up -d\ncurl -fsS http://127.0.0.1:3000/api/v1/health/live\ncurl -fsS http://127.0.0.1:3000/api/v1/health/ready',
            caption: 'Shell · start and verify',
          },
          {
            type: 'callout',
            tone: 'tip',
            text: 'Prefer a single published digest in production. Verify the OCI signature and digest with your supply-chain policy before upgrading.',
          },
        ],
      },
      {
        id: 'administrator',
        title: 'Create the first administrator',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open the panel', text: 'Browse to `http://127.0.0.1:3000` locally or to `BETTER_AUTH_URL`. Because no workspace exists yet, Pontria shows the setup form.' },
              { title: 'Fill in workspace and account details', text: 'Enter the workspace name, your name, email address, and a password of at least 12 characters.' },
              { title: 'Paste the bootstrap token', text: 'Use the value of `HA_BOOTSTRAP_TOKEN` from `.env.release`. If the token is refused, confirm it matches the running container environment.' },
              { title: 'Create the administrator', text: 'Pontria creates the workspace, the admin account, and the audit entry, then signs you in at `/app`.' },
            ],
          },
          {
            type: 'screenshot',
            src: '/dashboard/login.webp',
            alt: 'Pontria login page with email and password fields',
            caption: 'Once initialized, the setup form is replaced by the normal sign-in form.',
          },
        ],
      },
      {
        id: 'secure',
        title: 'Remove the bootstrap token and expose safely',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Remove the bootstrap token', text: 'Delete `HA_BOOTSTRAP_TOKEN` from `.env.release` and from your secret manager.' },
              { title: 'Recreate the container with the same volume', text: 'Reapply Compose keeping the named `/data` volume and the permanent secrets.' },
              {
                title: 'Put HTTPS in front',
                text: 'Configure your reverse proxy to preserve the public origin, forward the SSE stream used by operation logs, and use a longer read timeout for streaming responses.',
                code: 'docker compose -f infra/release/compose.yaml --env-file .env.release up -d',
              },
              { title: 'Confirm the health endpoint again', text: 'Check `/api/v1/health/ready` through the local port, then sign in again through the public HTTPS origin.' },
            ],
          },
          {
            type: 'callout',
            tone: 'warning',
            title: 'Never delete /data to fix a startup issue',
            text: 'The volume holds the database, vault records, and local backups. Take a consistent control-plane backup first using the built-in backup feature or `node infra/control-plane/backup.mjs`, and store `HA_MASTER_KEY` separately.',
          },
        ],
      },
      {
        id: 'next',
        title: 'Next steps',
        blocks: [
          {
            type: 'cards',
            items: [
              { title: 'Install on Coolify', text: 'Use the public image and Coolify-generated credentials.', href: '/docs/get-started/coolify' },
              { title: 'Operate Pontria', text: 'Back up, upgrade, and recover the control plane.', href: '/docs/operations/lifecycle#upgrade' },
              { title: 'Connect your first server', text: 'Add a Linux host, verify its SSH fingerprint, and check Docker readiness.', href: '/docs/get-started/first-server' },
              { title: 'Deploy your first service', text: 'Launch a catalog tool such as Uptime Kuma through a reviewed plan.', href: '/docs/get-started/first-service' },
              { title: 'Open-source engine stack', text: 'See every open-source engine Pontria orchestrates and its license.', href: '/docs/core/open-source-stack' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'coolify',
    title: 'Install Pontria on Coolify',
    navTitle: 'Coolify',
    description: 'Deploy the public Pontria image with Coolify, set up HTTPS, and create the first administrator.',
    intro: [
      'Create a Docker Compose Empty resource in your Coolify project. The template runs the Pontria panel and worker in one container and keeps SQLite and the vault on the persistent /data volume.',
    ],
    sections: [
      {
        id: 'compose',
        title: 'Compose template',
        blocks: [
          {
            type: 'code',
            caption: 'Docker Compose Empty',
            code: `services:
  pontria:
    image: ghcr.io/pontria/pontria:${RELEASE_VERSION}
    restart: unless-stopped
    environment:
      - SERVICE_URL_PONTRIA_3000
      - BETTER_AUTH_URL=\${SERVICE_URL_PONTRIA_3000}
      - BETTER_AUTH_SECRET=\${SERVICE_PASSWORD_64_PONTRIAAUTH}
      - HA_BOOTSTRAP_TOKEN=\${SERVICE_PASSWORD_64_PONTRIASETUP}
      - HA_MASTER_KEY=\${HA_MASTER_KEY:?}
      - PORT=3000
      - DATABASE_URL=file:/data/ha-manager.sqlite
    volumes:
      - pontria-data:/data
    healthcheck:
      test: ["CMD", "curl", "-fsS", "http://127.0.0.1:3000/api/v1/health/ready"]
      interval: 10s
      timeout: 5s
      retries: 6
      start_period: 30s
    stop_grace_period: 30s

volumes:
  pontria-data:`,
          },
        ],
      },
      {
        id: 'setup',
        title: 'Configure and deploy',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Assign an HTTPS domain', text: 'In Coolify, route the domain for the `pontria` component to internal port `3000`. Check that `BETTER_AUTH_URL` resolves to the exact public origin, such as `https://panel.example.com`.' },
              { title: 'Set the master key', text: 'Generate a key with `openssl rand -base64 32`, set `HA_MASTER_KEY` in Coolify, and store a copy separately from the volume and its backups. Coolify generates the authentication secret and first setup token.' },
              { title: 'Deploy and create the administrator', text: 'Wait for Healthy, then open the domain and use `SERVICE_PASSWORD_64_PONTRIASETUP` to complete setup. After sign-in works, remove the `HA_BOOTSTRAP_TOKEN` entry from the Compose template and redeploy with the same volume and permanent secrets.' },
            ],
          },
        ],
      },
      {
        id: 'verify',
        title: 'Verify and upgrade',
        blocks: [
          { type: 'p', text: 'Check `/api/v1/health/ready` over HTTPS and confirm that live operation updates reach the browser. For an upgrade, change the image tag and redeploy the same resource with its existing volume.' },
          { type: 'p', text: 'The image was verified on a fresh standalone Docker Compose deployment. Verify generated variables, HTTPS sign-in, and streaming on your Coolify instance.' },
          { type: 'cards', items: [
            { title: 'Install with Docker Compose', text: 'Set up Pontria on a standalone Docker host.', href: '/docs/get-started/install' },
            { title: 'Operate Pontria', text: 'Back up, upgrade, and recover the control plane.', href: '/docs/operations/lifecycle#upgrade' },
          ] },
        ],
      },
    ],
  },
  {
    slug: 'first-server',
    title: 'Connect your first server',
    description: 'Register a Linux host, install the panel SSH key, verify the host fingerprint, and check Docker and Compose.',
    engines: [
      { name: 'OpenSSH', role: 'Key-based login and host fingerprint verification' },
      { name: 'SFTP', role: 'Read-only verification transfer and config staging' },
      { name: 'Docker Engine + Compose', role: 'Required on the managed host' },
    ],
    image: { src: '/dashboard/servers.webp', alt: 'Pontria Servers inventory showing SSH and Docker status per host' },
    intro: [
      'Pontria manages Linux hosts without installing an agent. The worker connects over OpenSSH, verifies the host key, checks Docker Engine and Compose, and reads live CPU, memory, and network usage directly from `/proc` while the server page is open.',
      'Follow this tutorial to register a host, establish trust, install missing prerequisites, and run diagnostics.',
    ],
    sections: [
      {
        id: 'requirements',
        title: 'Host requirements',
        blocks: [
          {
            type: 'list',
            items: [
              'Linux with an OpenSSH server and SFTP access.',
              'A dedicated SSH account with `root` or passwordless `sudo -n` if Pontria should install Docker and Compose automatically. Otherwise install them manually in advance.',
              'Network reachability from the control plane over the direct route, a private network, or an already verified bastion.',
              'For HA clusters, a logical failure domain name such as `eu-west-a` for each host.',
            ],
          },
        ],
      },
      {
        id: 'register',
        title: 'Register the host',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open Servers', text: 'Select **Servers** in the sidebar, then click **Add server**.' },
              { title: 'Enter connection details', text: 'Set the server name, IP address or hostname, SSH port (default 22), and dedicated SSH account. Enter the address without `http://` or `https://`.' },
              { title: 'Choose the SSH path', text: 'Pick **Direct**, **Private network**, or **Via bastion** with an already verified bastion in the same workspace. The allowed network is inferred from the address.' },
              { title: 'Add the failure domain (optional)', text: 'Expand **Advanced options (high availability)** and set a logical failure domain such as `eu-west-a`. It is optional for a standalone host but required with distinct values for HA cluster nodes.' },
              { title: 'Create the server', text: 'Click **Create server**. Pontria opens the server details page so you can finish the connection.' },
            ],
          },
          {
            type: 'callout',
            tone: 'note',
            text: 'If another server already uses the same address and port, the form warns **Server already present** but still allows continuing, which is useful for a test. Avoid duplicates in normal use.',
          },
        ],
      },
      {
        id: 'verify',
        title: 'Install the panel key and verify the host',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Copy the panel public key', text: 'On the server details page, use the copy button next to **Panel public key**.' },
              { title: 'Add it to authorized_keys', text: 'On the server, add the key to `~/.ssh/authorized_keys` for the dedicated account. Keep `.ssh` at mode 700 and `authorized_keys` at mode 600.' },
              { title: 'Click Verify and connect', text: 'Pontria opens an SSH session and a verification SFTP transfer. On the first successful exchange it approves and stores the host fingerprint, then checks that fingerprint on every later connection.' },
              { title: 'Confirm Docker and Compose', text: 'If Docker is missing and the account is root or has passwordless sudo, Pontria installs Docker Engine and Compose with the distribution package manager. Otherwise it shows the manual action required.' },
            ],
          },
          {
            type: 'code',
            code: 'cat /etc/ssh/ssh_host_ed25519_key.pub\nssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub',
            caption: 'Trusted server console · optional out-of-band fingerprint check',
          },
          {
            type: 'callout',
            tone: 'tip',
            title: 'Pin the fingerprint out of band if you prefer',
            text: 'Open **Manual fingerprint verification (advanced)** in the server security panel to paste the Ed25519 host public key and its `SHA256:` fingerprint before any connection. Compare them from a trusted console, never from the same channel you are trying to secure.',
          },
        ],
      },
      {
        id: 'diagnostics',
        title: 'Check the server details',
        blocks: [
          {
            type: 'p',
            text: 'A verified server page shows the connection state, SFTP transfer status, Docker version, operating system, architecture, CPU count, memory, free disk, Compose version, network address, listening ports, and live usage. Use **Test connection** or rerun verification after changing keys or network rules.',
          },
          {
            type: 'screenshot',
            src: '/dashboard/server-detail.webp',
            alt: 'Pontria server details page showing SSH connection, SFTP verification, Docker version, system facts and usage panel',
            caption: 'The server details page groups connection health, system facts, usage, security and keys, and deletion.',
          },
          {
            type: 'p',
            text: 'Usage samples are read over SSH only while the page is open and visible. Closing the page, switching servers, or hiding the tab stops collection, and no sample is stored.',
          },
          {
            type: 'list',
            items: [
              '**Renew SSH key**: add the new public key to the host, test it in a separate session, remove the old entry, confirm rotation, and let Pontria verify rejection of the old key.',
              '**Disable access**: suspend diagnostics and perform the controlled withdrawal of the panel key. Confirm removal on the host so the worker observes rejection before deleting the vault secret.',
              '**Regenerate access key**: create a fresh identity after removal, then install the new public key and click **Verify and connect**.',
            ],
          },
        ],
      },
      {
        id: 'next',
        title: 'Next steps',
        blocks: [
          {
            type: 'cards',
            items: [
              { title: 'Deploy your first service', text: 'Use a verified server to launch a Docker template through a plan.', href: '/docs/get-started/first-service' },
              { title: 'Server inventory guide', text: 'Keys rotation, diagnostics, networks, and failure domains in depth.', href: '/docs/infrastructure/servers' },
              { title: 'Networks', text: 'Declare the private CIDRs and allowed endpoints used by clusters.', href: '/docs/infrastructure/networks' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'first-service',
    title: 'Deploy your first service',
    description: 'Deploy a Docker catalog tool such as Uptime Kuma through a reviewed plan and open it through an SSH tunnel.',
    engines: [
      { name: 'Docker Engine + Compose', role: 'Runs each service in an isolated project' },
      { name: 'Uptime Kuma', role: 'Example catalog template (MIT)' },
      { name: 'OpenSSH', role: 'Private local port forwarding for tool access' },
    ],
    image: { src: '/dashboard/deployments.webp', alt: 'Pontria deployments list with service status and template controls' },
    intro: [
      'Pontria turns Docker deployment into a reviewable plan. You choose a versioned template or a custom stateless service, preview the exact changes, confirm the plan, and follow the operation log while the worker applies it over OpenSSH/SFTP.',
      'In this tutorial you deploy Uptime Kuma from the built-in catalog on a verified server.',
    ],
    sections: [
      {
        id: 'requirements',
        title: 'Before you deploy',
        blocks: [
          {
            type: 'list',
            items: [
              'A server with a verified SSH connection and a recent diagnostic (see [Connect your first server](/docs/get-started/first-server)).',
              'Docker Engine and Docker Compose available in a non-expired host observation.',
              'A free published port on the host if you want to open the tool later.',
            ],
          },
        ],
      },
      {
        id: 'template',
        title: 'Choose a template',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open Deployments', text: 'Select **Deployments** in the sidebar and click **Deploy**.' },
              { title: 'Pick From a template', text: 'Browse the catalog of six ready-to-deploy open-source tools: Uptime Kuma, Adminer, pgAdmin 4, pgweb, Gotify, and Databasus. Select **Uptime Kuma**.' },
              { title: 'Set name and target', text: 'Enter a unique deployment name, such as `uptime`, choose the verified target server, and set the published port. The default bind address is `127.0.0.1` (**SSH tunnel (loopback)**), which is the safest choice.' },
              { title: 'Fill variables and secrets', text: 'Provide required template variables and secrets. Secrets are encrypted in the Pontria vault with AES-256-GCM and are never displayed again after creation.' },
            ],
          },
          {
            type: 'callout',
            tone: 'tip',
            text: 'If you select `0.0.0.0` (**Network (all interfaces)**), Pontria warns you explicitly. Protect the published port with a firewall, VPN, or TLS reverse proxy and authentication.',
          },
        ],
      },
      {
        id: 'plan',
        title: 'Review and apply the plan',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Click Preview plan', text: 'Pontria creates an immutable plan with a SHA-256 fingerprint, generation, expiration after 15 minutes, diff, risks, and blocking prerequisites.' },
              { title: 'Read the plan review', text: 'Check the target server, image digest, published port, bind address, volume, variables, and warnings. Confirmation stays disabled while a blocking prerequisite exists.' },
              { title: 'Confirm and apply', text: 'Tick **I confirm applying this plan to the target resource** and click **Apply plan**. The worker reserves the port, stages a private Compose file over SFTP, validates it with `docker compose config`, and applies it under a remote `flock`.' },
              { title: 'Follow the operation', text: 'Watch the compact progress panel and the event log. A second apply with unchanged configuration is idempotent and does not recreate the container.' },
            ],
          },
          {
            type: 'screenshot',
            src: '/dashboard/deployment-detail.webp',
            alt: 'Pontria deployment details page showing state, declared configuration, SSH tunnel command and open tool button',
            caption: 'The deployment page shows the observed generation, container state, configuration, and access instructions.',
          },
        ],
      },
      {
        id: 'access',
        title: 'Open the tool',
        blocks: [
          {
            type: 'p',
            text: 'When the deployment publishes to loopback, the tool page shows a ready-to-copy SSH tunnel command and an **Open tool** button. The tool listens only on the server loopback interface and is reachable at the local address shown on the page without opening a port on the host network.',
          },
          {
            type: 'code',
            code: 'ssh -N -L 18080:127.0.0.1:18080 -p 22 ha-admin@203.0.113.10',
            caption: 'Example · run the exact command shown on your deployment page',
          },
          {
            type: 'p',
            text: 'If the published address is `0.0.0.0`, Pontria provides the direct URL `http://<server-address>:<port>` and reminds you that firewall rules and TLS/authentication remain your responsibility.',
          },
        ],
      },
      {
        id: 'next',
        title: 'Next steps',
        blocks: [
          {
            type: 'cards',
            items: [
              { title: 'Docker deployments guide', text: 'Custom services, editing, removal, retained volumes, purge, and deletion from the list.', href: '/docs/infrastructure/deployments' },
              { title: 'Access points', text: 'Add HAProxy or PgBouncer in front of PostgreSQL clusters.', href: '/docs/connectivity/access-points' },
              { title: 'Backups', text: 'Protect PostgreSQL with pgBackRest, Redis with RDB, and the control plane with SQLite backups.', href: '/docs/operations/backups' },
            ],
          },
        ],
      },
    ],
  },
]
