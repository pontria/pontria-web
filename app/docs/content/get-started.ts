import type { DocPage } from './types'

export const getStartedPages: DocPage[] = [
  {
    slug: 'install',
    title: 'Install Pontria with Docker Compose',
    description: 'Start Pontria from its public Docker image and create the first administrator.',
    intro: [
      'Deploy the Pontria control plane on a Linux host with Docker Engine, Docker Compose, and an HTTPS reverse proxy. The published image includes the panel and worker. The named volume stores the SQLite database and encrypted secrets.',
      'Review the [public alpha limitations](/docs/help/status) before connecting important infrastructure.',
    ],
    sections: [
      {
        id: 'prepare',
        title: 'Create the Compose file',
        blocks: [
          { type: 'p', text: 'Create a dedicated directory and save this file as `compose.yaml`. It binds the panel to localhost.' },
          {
            type: 'code',
            caption: 'compose.yaml',
            code: `services:
  pontria:
    image: ghcr.io/pontria/pontria:latest
    restart: unless-stopped
    env_file: .env
    ports:
      - "127.0.0.1:3000:3000"
    volumes:
      - pontria-data:/data

volumes:
  pontria-data:`,
          },
        ],
      },
      {
        id: 'configure',
        title: 'Generate the setup credentials',
        blocks: [
          { type: 'p', text: 'Run this once in the same directory. Save the master key separately from the data volume and backups. Set `BETTER_AUTH_URL` to your exact public HTTPS origin before starting Pontria.' },
          {
            type: 'code',
            code: `(
  set -eC
  umask 077
  printf 'BETTER_AUTH_URL=https://pontria.example.com\nBETTER_AUTH_SECRET=%s\nHA_MASTER_KEY=%s\nHA_BOOTSTRAP_TOKEN=%s\n' \
    "$(openssl rand -base64 32)" \
    "$(openssl rand -base64 32)" \
    "$(openssl rand -hex 32)" > .env
)`,
          },
        ],
      },
      {
        id: 'start',
        title: 'Start Pontria',
        blocks: [
          { type: 'code', code: 'docker compose up -d --wait\ncurl -fsS http://127.0.0.1:3000/api/v1/health/ready' },
        ],
      },
      {
        id: 'secure',
        title: 'Route HTTPS to the panel',
        blocks: [
          { type: 'p', text: 'Configure the reverse proxy on the Docker host to forward requests to `127.0.0.1:3000`. Keep the same hostname as `BETTER_AUTH_URL` and allow Server-Sent Events for live operation updates. Verify `/api/v1/health/ready` through the public HTTPS URL before creating the administrator.' },
        ],
      },
      {
        id: 'administrator',
        title: 'Create the first administrator',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open the setup page', text: 'Open your public HTTPS domain. Enter your workspace and account details, then use the value of `HA_BOOTSTRAP_TOKEN` from `.env`.' },
              { title: 'Remove the setup token', text: 'After verifying sign-in, remove the `HA_BOOTSTRAP_TOKEN` line from `.env` and run `docker compose up -d --wait` again. Keep the volume, master key, and authentication secret.' },
            ],
          },
        ],
      },
      {
        id: 'update',
        title: 'Update Pontria',
        blocks: [
          { type: 'p', text: 'Stable releases update `:latest` automatically. The current alpha was tagged manually. Future prereleases do not move the tag automatically. Back up the control plane before updating and keep the same volume and secrets.' },
          { type: 'code', code: 'docker compose pull pontria\ndocker compose up -d --wait pontria' },
        ],
      },
      {
        id: 'next',
        title: 'Next steps',
        blocks: [
          {
            type: 'cards',
            items: [
              { title: 'Install on Coolify', text: 'Use the Coolify Compose template and generated credentials.', href: '/docs/get-started/coolify' },
              { title: 'Operate Pontria', text: 'Back up, upgrade, and recover the control plane.', href: '/docs/operations/lifecycle#upgrade' },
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
      'Review the [public alpha limitations](/docs/help/status) before connecting important infrastructure.',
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
    image: ghcr.io/pontria/pontria:latest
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
          { type: 'p', text: 'Check `/api/v1/health/ready` over HTTPS and confirm that live operation updates reach the browser. Use **Pull latest and restart** to pull the current `:latest` image and keep the existing volume. Stable releases update `:latest` automatically. The current alpha was tagged manually. To pin an installation, replace `:latest` with a version tag or digest.' },
          { type: 'p', text: 'The image was verified on a fresh standalone Docker Compose deployment. Verify generated variables, HTTPS sign-in, and streaming on your Coolify instance.' },
          { type: 'cards', items: [
            { title: 'Install with Docker Compose', text: 'Set up Pontria on a standalone Docker host.', href: '/docs/get-started/install' },
            { title: 'Operate Pontria', text: 'Back up, upgrade, and recover the control plane.', href: '/docs/operations/lifecycle#upgrade' },
          ] },
        ],
      },
    ],
  },
]
