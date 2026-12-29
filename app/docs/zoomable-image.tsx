'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

type Props = {
  src: string
  alt: string
  caption?: string
  width?: number
  height?: number
  priority?: boolean
}

const MIN_ZOOM = 1
const MAX_ZOOM = 4
const ZOOM_STEP = 0.25

function clampZoom(value: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(value * 100) / 100))
}

export function ZoomableImage({ src, alt, caption, width = 1440, height = 920, priority = false }: Props) {
  const [open, setOpen] = useState(false)
  const [zoom, setZoom] = useState(1)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  const close = useCallback(() => {
    setOpen(false)
    setZoom(1)
    previousFocusRef.current?.focus()
  }, [])

  const openViewer = () => {
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setZoom(1)
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        setZoom((value) => clampZoom(value + ZOOM_STEP))
      } else if (event.key === '-') {
        event.preventDefault()
        setZoom((value) => clampZoom(value - ZOOM_STEP))
      } else if (event.key === '0') {
        event.preventDefault()
        setZoom(1)
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    closeButtonRef.current?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, close])

  const viewer = open ? (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={caption ?? alt}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="lightbox-panel">
        <div className="lightbox-bar">
          <span className="lightbox-caption">{caption ?? alt}</span>
          <div className="lightbox-controls">
            <button
              type="button"
              onClick={() => setZoom((value) => clampZoom(value - ZOOM_STEP))}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out"
            >
              −
            </button>
            <span className="lightbox-zoom" aria-live="polite">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((value) => clampZoom(value + ZOOM_STEP))}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in"
            >
              +
            </button>
            <button type="button" onClick={() => setZoom(1)} aria-label="Reset zoom">Reset</button>
            <button ref={closeButtonRef} type="button" onClick={close} aria-label="Close image viewer">
              Close ✕
            </button>
          </div>
        </div>
        <div
          className={'lightbox-stage' + (zoom > 1 ? ' is-zoomed' : '')}
          onClick={(event) => {
            if (event.target === event.currentTarget) close()
          }}
        >
          <img
            src={src}
            alt={alt}
            className={zoom > 1 ? 'is-zoomed' : undefined}
            style={zoom > 1 ? { width: `${zoom * 100}%`, maxWidth: 'none', maxHeight: 'none' } : undefined}
            onClick={(event) => {
              event.stopPropagation()
              setZoom((value) => (value === 1 ? 1.5 : 1))
            }}
          />
        </div>
      </div>
    </div>
  ) : null

  return (
    <>
      <button
        type="button"
        className="zoom-trigger"
        onClick={openViewer}
        aria-label={`Open full-screen image: ${alt}`}
      >
        <Image src={src} alt={alt} width={width} height={height} unoptimized preload={priority} />
        <span className="zoom-hint" aria-hidden="true">Click to zoom</span>
      </button>
      {viewer && typeof document !== 'undefined' ? createPortal(viewer, document.body) : null}
    </>
  )
}
