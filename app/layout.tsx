import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { SiteFooter } from './components/site-footer'
import { SiteHeader } from './components/site-header'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Pontria | Self-hosted PostgreSQL HA and Redis platform',
    template: '%s | Pontria',
  },
  description: 'Run highly available PostgreSQL and Redis on your own servers. One console for clusters, direct connection endpoints, backups and failover. Open source.',
  icons: { icon: '/pontria.svg' },
}

export const viewport: Viewport = { colorScheme: 'dark', themeColor: '#141414' }

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body>
        <a className="skip-link" href="#content">Skip to content</a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  )
}
