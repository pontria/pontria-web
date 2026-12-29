import { createSearchAPI } from 'fumadocs-core/search/server'

import { allPages, pagePlainText, sectionPlainText, stripMarkup } from '../../docs/content'

export const { GET } = createSearchAPI('simple', {
  indexes: [
    {
      title: 'Pontria documentation',
      content: stripMarkup(
        'Install Pontria, connect a Linux server, deploy Docker services, and operate PostgreSQL with Patroni and etcd, Redis with Sentinel, HAProxy, PgBouncer, and pgBackRest.',
      ),
      url: '/docs',
    },
    ...allPages.flatMap(({ category, page, href }) => [
      {
        title: page.title,
        content: stripMarkup(pagePlainText(page)),
        breadcrumbs: [category.title],
        url: href,
      },
      ...page.sections.map((section) => ({
        title: section.title,
        content: stripMarkup(sectionPlainText(section)),
        breadcrumbs: [category.title, page.title],
        url: href + '#' + section.id,
      })),
    ]),
  ],
})
