import type { Root } from 'fumadocs-core/page-tree'
import { DocsLayout } from 'fumadocs-ui/layouts/docs'
import { RootProvider } from 'fumadocs-ui/provider/next'
import type { ReactNode } from 'react'

import { categories, pageHref } from './content'
import { DocsSearchDialog } from './search-dialog'

const tree: Root = {
  name: 'Pontria documentation',
  children: [
    { type: 'page', name: 'Overview', url: '/docs' },
    ...categories.map((category) => ({
      type: 'folder' as const,
      name: category.title,
      description: category.description,
      collapsible: true,
      defaultOpen: true,
      children: category.pages.map((page) => ({
        type: 'page' as const,
        name: page.navTitle ?? page.title,
        description: page.description,
        url: pageHref(category.id, page.slug),
      })),
    })),
  ],
}

export default function DocumentationLayout({ children }: { children: ReactNode }) {
  return (
    <RootProvider theme={{ enabled: false }} search={{ SearchDialog: DocsSearchDialog }}>
      <main id="content">
        <DocsLayout
          tree={tree}
          tabs={false}
          nav={{ title: 'Documentation', url: '/docs' }}
          sidebar={{ collapsible: false }}
          themeSwitch={{ enabled: false }}
          containerProps={{ className: 'pontria-docs' }}
        >
          {children}
        </DocsLayout>
      </main>
    </RootProvider>
  )
}
