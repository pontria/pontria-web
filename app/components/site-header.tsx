'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { APP_RELEASES_URL, APP_REPO_URL, RELEASE_VERSION } from '../site-config'

const navigation = [
  { href: '/features', label: 'Features' },
  { href: '/docs', label: 'Docs' },
  { href: APP_RELEASES_URL, label: 'Changelog', external: true },
  { href: APP_REPO_URL, label: 'GitHub', external: true },
]

function isCurrent(pathname: string, href: string) {
  if (href === '/docs') return pathname === '/docs' || pathname.startsWith('/docs/')
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(href + '/')
}

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header className="site-header">
      <div className="shell-wide header-inner">
        <Link className="brand" href="/">
          <Image src="/pontria.svg" alt="" width={30} height={30} /> Pontria
        </Link>

        <nav className="site-nav" aria-label="Main navigation">
          {navigation.map((item) =>
            item.external ? (
              <a key={item.label} href={item.href} target="_blank" rel="noreferrer" className="site-nav-external">
                {item.label} <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="header-actions">
          <Link className="header-status" href="/docs/help/status">
            <span className="status-dot" aria-hidden="true" /> Public alpha · v{RELEASE_VERSION}
          </Link>
          <Link className="button header-cta" href="/docs/get-started/install">
            Install Pontria <span aria-hidden="true">→</span>
          </Link>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="nav-toggle-bars" aria-hidden="true" />
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">
          <div className="mobile-nav-inner">
            {navigation.map((item) =>
              item.external ? (
                <a key={item.label} href={item.href} target="_blank" rel="noreferrer">
                  {item.label} <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              ),
            )}
            <div className="mobile-nav-actions">
              <Link className="header-status" href="/docs/help/status">
                <span className="status-dot" aria-hidden="true" /> Public alpha · v{RELEASE_VERSION}
              </Link>
              <Link className="button primary" href="/docs/get-started/install">
                Install Pontria <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  )
}
