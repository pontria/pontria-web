import { administrationPages } from './administration'
import { connectivityPages } from './connectivity'
import { corePages } from './core'
import { databasesPages } from './databases'
import { getStartedPages } from './get-started'
import { helpPages } from './help'
import { infrastructurePages } from './infrastructure'
import { operationsPages } from './operations'
import type { Block, DocCategory, DocPage } from './types'

export type { Block, DocCategory, DocPage, DocSection, Engine, StepItem } from './types'

export const categories: DocCategory[] = [
  {
    id: 'get-started',
    title: 'Get started',
    description: 'Install the control plane, connect a host, and deploy your first service.',
    pages: getStartedPages,
  },
  {
    id: 'core',
    title: 'Console & concepts',
    description: 'Learn the interface, the plan-driven workflow, and the open-source engines behind Pontria.',
    pages: corePages,
  },
  {
    id: 'infrastructure',
    title: 'Infrastructure',
    description: 'Servers, networks, Docker deployments, and read-only import.',
    pages: infrastructurePages,
  },
  {
    id: 'databases',
    title: 'Databases',
    description: 'PostgreSQL HA with Patroni and etcd, Redis HA with Sentinel.',
    pages: databasesPages,
  },
  {
    id: 'connectivity',
    title: 'Connectivity',
    description: 'HAProxy access points, PgBouncer pools, and external exposures.',
    pages: connectivityPages,
  },
  {
    id: 'operations',
    title: 'Operations',
    description: 'pgBackRest backups, restores, monitoring, alerts, lifecycle, and upgrades.',
    pages: operationsPages,
  },
  {
    id: 'administration',
    title: 'Administration',
    description: 'Workspace settings, S3 storage, email alerts, users, and profile.',
    pages: administrationPages,
  },
  {
    id: 'help',
    title: 'Help',
    description: 'Alpha limitations, troubleshooting, and runbooks.',
    pages: helpPages,
  },
]

export type IndexedPage = {
  category: DocCategory
  page: DocPage
  href: string
  slug: string[]
}

export const allPages: IndexedPage[] = categories.flatMap((category) =>
  category.pages.map((page) => ({
    category,
    page,
    href: `/docs/${category.id}/${page.slug}`,
    slug: [category.id, page.slug],
  })),
)

export function pageHref(categoryId: string, slug: string) {
  return `/docs/${categoryId}/${slug}`
}

export function categoryHref(categoryId: string) {
  return `/docs#${categoryId}`
}

export function getPage(slug: string[] | undefined) {
  if (!slug || slug.length !== 2) return undefined
  return allPages.find((entry) => entry.slug[0] === slug[0] && entry.slug[1] === slug[1])
}

function blockText(block: Block): string[] {
  switch (block.type) {
    case 'p':
      return [block.text]
    case 'code':
      return [block.caption ?? '', block.code]
    case 'callout':
      return [block.title ?? '', block.text]
    case 'screenshot':
      return [block.caption ?? '', block.alt]
    case 'list':
      return block.items
    case 'steps':
      return block.items.flatMap((item) => [item.title, item.text, item.code ?? ''])
    case 'table':
      return [...block.head, ...block.rows.flat()]
    case 'cards':
      return block.items.flatMap((item) => [item.title, item.text])
  }
}

export function pagePlainText(page: DocPage) {
  return [
    page.title,
    page.description,
    ...page.intro,
    ...(page.engines ?? []).flatMap((engine) => [engine.name, engine.role, engine.license ?? '']),
    ...page.sections.flatMap((section) => [section.title, ...section.blocks.flatMap(blockText)]),
  ].join(' ')
}

export function sectionPlainText(section: DocPage['sections'][number]) {
  return [section.title, ...section.blocks.flatMap(blockText)].join(' ')
}

export function stripMarkup(text: string) {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}
