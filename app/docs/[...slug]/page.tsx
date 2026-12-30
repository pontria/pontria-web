import { DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'

import { DocBlocks } from '../blocks'
import { allPages, getPage } from '../content'
import { ZoomableImage } from '../zoomable-image'

type Props = { params: Promise<{ slug: string[] }> }

const movedPages = new Map([
  ['get-started/first-server', '/docs/infrastructure/servers'],
  ['get-started/first-service', '/docs/infrastructure/deployments'],
])

export function generateStaticParams() {
  return [
    ...allPages.map(({ slug }) => ({ slug })),
    ...Array.from(movedPages.keys(), (path) => ({ slug: path.split('/') })),
  ]
}

async function resolvePage(params: Props['params']) {
  const { slug } = await params
  const moved = movedPages.get(slug.join('/'))
  if (moved) permanentRedirect(moved)
  const entry = getPage(slug)
  if (!entry) notFound()
  return entry
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await resolvePage(params)
  return { title: page.title, description: page.description }
}

export default async function DocPageRoute({ params }: Props) {
  const { category, page } = await resolvePage(params)
  const toc = page.sections.map(({ id, title }) => ({ depth: 2, title, url: '#' + id }))

  return (
    <DocsPage toc={toc} breadcrumb={{ enabled: false }} className="docs-content doc-article">
      <div className="docs-intro doc-header">
        <nav className="doc-breadcrumb" aria-label="Breadcrumb">
          <Link href="/docs">Docs</Link>
          <span aria-hidden="true">/</span>
          <span>{category.title}</span>
        </nav>
        <DocsTitle>{page.title}</DocsTitle>
        <DocsDescription>{page.description}</DocsDescription>
        {page.engines && page.engines.length > 0 && (
          <div className="doc-engine-block">
            <span className="doc-engine-label">Open-source engines</span>
            <div className="engine-strip">
              {page.engines.map((engine) => (
                <span key={engine.name} className="engine-pill" title={engine.role}>
                  <strong>{engine.name}</strong>
                  <span>{engine.role}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {page.image && (
        <figure className="doc-figure doc-hero-figure">
          <ZoomableImage
            src={page.image.src}
            alt={page.image.alt}
            caption={page.image.caption ?? page.image.alt}
            priority
          />
          {page.image.caption && <figcaption>{page.image.caption}</figcaption>}
        </figure>
      )}

      <div className="doc-lead">
        <DocBlocks blocks={page.intro.map((text) => ({ type: 'p' as const, text }))} />
      </div>

      <div className="doc-sections">
        {page.sections.map((section) => (
          <section key={section.id} id={section.id} className="docs-section doc-section">
            <h2>{section.title}</h2>
            <DocBlocks blocks={section.blocks} />
          </section>
        ))}
      </div>
    </DocsPage>
  )
}
