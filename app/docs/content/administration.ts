import type { DocPage } from './types'

export const administrationPages: DocPage[] = [
  {
    slug: 'settings',
    title: 'Settings: workspace, S3 and email alerts',
    description: 'Change workspace name and language, configure S3-compatible backup storage, and set up SMTP or Resend alert emails.',
    engines: [
      { name: 'Better Auth', role: 'Workspace permissions and sessions' },
      { name: 'S3 (SigV4 + TLS)', role: 'Optional backup repository' },
      { name: 'SMTP', role: 'Self-hosted notification relay' },
      { name: 'Resend API', role: 'HTTPS transactional email' },
    ],
    image: { src: '/dashboard/settings.webp', alt: 'Settings page with workspace name, interface language, S3 configuration and email alert sections' },
    intro: [
      'The **Settings** screen holds workspace-level preferences and integrations: the shared workspace name, interface language, S3 backup storage, and email alert notifications.',
      'Editing requires the `workspace:edit` permission (Administrator role). Stored secrets are encrypted in the vault and never returned in clear text by the API.',
    ],
    sections: [
      {
        id: 'workspace',
        title: 'Change workspace name and language',
        blocks: [
          {
            type: 'screenshot',
            src: '/dashboard/settings.webp',
            alt: 'Settings page with Workspace panel and S3 configuration form',
            caption: 'Settings groups Workspace, S3 configuration, and Email alerts in separate sections.',
          },
          {
            type: 'steps',
            items: [
              { title: 'Open Settings', text: 'Select **Settings** in the Administration group of the sidebar.' },
              { title: 'Edit the workspace name', text: 'The name appears in the sidebar and breadcrumb and is shared by all members of the control plane.' },
              { title: 'Choose the interface language', text: 'Select **English** or **Français**. The chosen language is displayed in the panel for all members and takes effect after saving (members may need to refresh).' },
              { title: 'Save', text: 'Click **Save**. Changes are audited.' },
            ],
          },
        ],
      },
      {
        id: 's3',
        title: 'Configure S3 backup storage',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Locate S3 configuration', text: 'In **Settings → S3 configuration**, check the badge: `S3 configured` or `S3 not configured`.' },
              { title: 'Enter endpoint and bucket', text: 'Fill **Endpoint** (for example `s3.example.com`), **Port** (443 by default), **Bucket**, and **Region** (default `us-east-1`).' },
              { title: 'Enter credentials and CA', text: 'Provide the access key, secret key, and optional CA certificate for TLS-verified S3-compatible storage. Leave the secret key empty when editing to keep the stored secret.' },
              { title: 'Save and sync clusters', text: 'After saving, Pontria audits `backup_storage.updated` and queues a `cluster_sync_backup_config` task per PostgreSQL `ready`/`degraded` cluster. The toast reports how many PostgreSQL clusters are being synced.' },
              { title: 'Wait for stanza initialization', text: 'The worker writes `pgbackrest.conf` and optional `s3-ca.crt`, activates them in the Patroni container without restarting, and initializes pgBackRest stanzas for configured repositories.' },
            ],
          },
          {
            type: 'callout',
            tone: 'note',
            title: 'Backup plans choose their destination',
            text: 'Settings only stores the S3 target; each backup plan chooses Local only, S3 only, or Local + S3. No S3 environment variables are read. Changing storage does not migrate existing backups, and restore refuses an S3 artifact whose storage fingerprint differs.',
          },
        ],
      },
      {
        id: 'email',
        title: 'Set up email alerts',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open Email alerts', text: 'Scroll to **Email alerts** in Settings. The badge shows `Alert emails enabled`, `Configured, disabled`, or `Not configured`.' },
              { title: 'Enable notifications and choose provider', text: 'Turn on **Enable email notifications** and select **SMTP (self-hosted)** or **Resend (API)**.' },
              { title: 'Set sender, recipients and severity', text: 'Enter the sender address and optional name, recipient addresses (1–20, separated by commas), and minimum severity (`Info`, `Warning`, `Critical`).' },
              { title: 'Fill provider settings', text: 'For SMTP: server host, port (587 default), TLS security (`STARTTLS (587)`, `Implicit TLS (465)`, or `None (internal network)`), optional username/password, and whether to verify the server TLS certificate. For Resend: the API key; the sender domain must be verified in Resend.' },
              { title: 'Save and send a test', text: 'Save the form, then click **Send test email**. The result appears in the **Recent deliveries** list as `Sent` or `Failed` with type `Test` or `Alert`.' },
            ],
          },
          {
            type: 'callout',
            tone: 'note',
            title: 'Notification behavior',
            text: 'An email is sent for each new alert, severity escalation, reopening after resolution, or end of silence, subject to minimum severity. Acknowledged, resolved, or snoozed alerts are not resent. Saving with notifications enabled marks already-open alerts as known to avoid a backlog blast. Secrets are stored as `alert_smtp` or `alert_resend` vault entries and exposed only as boolean flags.',
          },
        ],
      },
    ],
  },
  {
    slug: 'users',
    title: 'Users, roles and profile',
    description: 'Invite workspace members, assign Administrator, Operator or Viewer roles, and manage your own profile and password.',
    engines: [
      { name: 'Better Auth', role: 'Accounts, sessions, password change, role enforcement' },
    ],
    image: { src: '/dashboard/users.webp', alt: 'Users page with member counters, member list, roles, and permissions matrix' },
    intro: [
      'The **Users** screen is available to administrators and manages workspace members and their single role. Permissions are enforced by the server on every request, not only hidden in the UI.',
      'Every member also has a personal **My profile** page for their name, email, and password.',
    ],
    sections: [
      {
        id: 'roles',
        title: 'Understand roles and permissions',
        blocks: [
          {
            type: 'screenshot',
            src: '/dashboard/users.webp',
            alt: 'Users page with Administrator, Operator, Viewer counters, member list and roles and permissions table',
            caption: 'The permissions matrix summarizes what each role can do; the workspace always keeps at least one administrator.',
          },
          {
            type: 'table',
            head: ['Permission', 'Administrator', 'Operator', 'Viewer'],
            rows: [
              ['View the workspace, resources, and monitoring', 'Yes', 'Yes', 'Yes'],
              ['Change workspace name and settings', 'Yes', 'No', 'No'],
              ['List members and view their roles', 'Yes', 'No', 'No'],
              ['Add a member, change role, or remove from workspace', 'Yes', 'No', 'No'],
              ['Add, configure, and remove servers', 'Yes', 'No', 'No'],
              ['Run diagnostics and SSH inventory', 'Yes', 'Yes', 'No'],
              ['Create and edit networks', 'Yes', 'No', 'No'],
              ['Manage deployments, clusters, access, exposures, backups', 'Yes', 'No', 'No'],
              ['Create and apply plans, cancel operations, acknowledge alerts', 'Yes', 'Yes', 'No'],
            ],
          },
          {
            type: 'p',
            text: 'Role descriptions: **Administrator** manages the workspace (members, servers, networks, deployments, operations, settings). **Operator** views resources and runs authorized operations, diagnostics, and alerts. **Viewer** views the workspace, resources, and monitoring without taking action.',
          },
        ],
      },
      {
        id: 'members',
        title: 'Add, change, and remove members',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'Open Users', text: 'Select **Users** in the Administration group (administrators only). The summary shows total members and counts per role.' },
              { title: 'Click Add member', text: 'Enter the member full name, email address, role, and an initial password (or follow the form confirmation). Share credentials over a secure channel; the member can sign in immediately.' },
              { title: 'Search and filter', text: 'Use the search field (name, email, or role) and the **All roles** filter to find members.' },
              { title: 'Change a role', text: 'Select the role control in the member row and choose the new role. The server updates it and records the change.' },
              { title: 'Remove a member', text: 'Click **Remove**, then type the member email address exactly to confirm. The account and all sessions are deleted immediately; the action is irreversible and audit history is kept. The workspace always keeps at least one administrator.' },
            ],
          },
        ],
      },
      {
        id: 'profile',
        title: 'Manage your profile',
        blocks: [
          {
            type: 'screenshot',
            src: '/dashboard/profile.webp',
            alt: 'My profile page with personal information and password change forms',
            caption: 'My profile shows personal information, workspace membership date, and password change fields.',
          },
          {
            type: 'steps',
            items: [
              { title: 'Open My profile', text: 'Click your account in the sidebar footer or navigate to **My profile**.' },
              { title: 'Update personal information', text: 'Change your full name (shown in the sidebar and member list) or email address (used as the sign-in identifier; one address per account), then click **Save profile**.' },
              { title: 'Change your password', text: 'Enter your current password, a new password of at least 12 characters, and its confirmation. Click **Change password**. Your other active sessions are signed out after the change.' },
            ],
          },
          {
            type: 'callout',
            tone: 'note',
            text: 'If your account does not use a local password (for example an external identity), the password form indicates that no local password is available.',
          },
        ],
      },
    ],
  },
]
