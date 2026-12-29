import Link from 'next/link'

export default function NotFound() {
  return (
    <main id="content" className="shell not-found">
      <h1>Page unavailable</h1>
      <Link href="/">Back to Pontria →</Link>
    </main>
  )
}
