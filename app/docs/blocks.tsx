import Link from 'next/link'
import type { ReactNode } from 'react'

import type { Block } from './content'
import { ZoomableImage } from './zoomable-image'

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*)/g)
  return parts.map((part, index) => {
    if (!part) return null

    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={index} className="inline-code">{part.slice(1, -1)}</code>
    }

    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>
    }

    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link) {
      const [, label, href] = link
      if (href.startsWith('/')) {
        return <Link key={index} href={href}>{label}</Link>
      }
      return <a key={index} href={href} target="_blank" rel="noreferrer">{label}</a>
    }

    return <span key={index}>{part}</span>
  })
}

function Code({ code, caption }: { code: string; caption?: string }) {
  return (
    <figure className="doc-code">
      {caption && <figcaption>{caption}</figcaption>}
      <pre tabIndex={0}><code>{code}</code></pre>
    </figure>
  )
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'p':
      return <p>{renderInline(block.text)}</p>

    case 'steps':
      return (
        <ol className="doc-steps">
          {block.items.map((item, index) => (
            <li key={item.title} className="doc-step">
              <span className="doc-step-number" aria-hidden="true">{index + 1}</span>
              <div className="doc-step-body">
                <h3>{renderInline(item.title)}</h3>
                <p>{renderInline(item.text)}</p>
                {item.code && <Code code={item.code} />}
              </div>
            </li>
          ))}
        </ol>
      )

    case 'code':
      return <Code code={block.code} caption={block.caption} />

    case 'callout': {
      const label = block.tone === 'tip' ? 'Tip' : block.tone === 'warning' ? 'Warning' : 'Note'
      return (
        <aside className={`doc-callout doc-callout-${block.tone}`} role="note">
          <span className="doc-callout-label">{label}</span>
          {block.title && <p className="doc-callout-title">{renderInline(block.title)}</p>}
          <p>{renderInline(block.text)}</p>
        </aside>
      )
    }

    case 'screenshot':
      return (
        <figure className="doc-figure">
          <ZoomableImage
            src={block.src}
            alt={block.alt}
            caption={block.caption?.replace(/`/g, '')}
          />
          {block.caption && <figcaption>{renderInline(block.caption)}</figcaption>}
        </figure>
      )

    case 'list':
      return block.ordered ? (
        <ol className="doc-list">{block.items.map((item) => <li key={item}>{renderInline(item)}</li>)}</ol>
      ) : (
        <ul className="doc-list">{block.items.map((item) => <li key={item}>{renderInline(item)}</li>)}</ul>
      )

    case 'table':
      return (
        <div className="doc-table-wrap">
          <table className="doc-table">
            <thead>
              <tr>{block.head.map((cell) => <th key={cell}>{renderInline(cell)}</th>)}</tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => <td key={cellIndex}>{renderInline(cell)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )

    case 'cards':
      return (
        <div className="doc-link-cards">
          {block.items.map((item) => {
            const content = (
              <>
                <span className="doc-link-card-title">{renderInline(item.title)} <span aria-hidden="true">→</span></span>
                <span className="doc-link-card-text">{renderInline(item.text)}</span>
              </>
            )
            if (item.href.startsWith('http')) {
              return (
                <a key={item.href + item.title} href={item.href} target="_blank" rel="noreferrer" className="doc-link-card">
                  {content}
                </a>
              )
            }
            return (
              <Link key={item.href + item.title} href={item.href} className="doc-link-card">
                {content}
              </Link>
            )
          })}
        </div>
      )
  }
}

export function DocBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="doc-blocks">
      {blocks.map((block, index) => <BlockView key={index} block={block} />)}
    </div>
  )
}
