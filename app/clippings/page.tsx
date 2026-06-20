import Link from "next/link"
import { ExternalLink } from "lucide-react"

import { archivePagesEnabled, getClippings } from "@/lib/content"

export const metadata = { title: "Clippings" }

export default function ClippingsPage() {
  if (!archivePagesEnabled()) return <ArchiveDisabled title="Clippings" />

  const clippings = getClippings()

  return (
    <main className="mx-auto max-w-7xl px-5 py-fluid-md sm:px-8 lg:px-12">
      <header className="max-w-3xl">
        <p className="label-meta text-rust">Clipping desk</p>
        <h1 className="mt-3 font-display text-section leading-none tracking-tight text-ink">Clippings</h1>
        <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-quiet">
          Web articles, YouTube transcripts, and saved research captured from the browser.
        </p>
      </header>

      <div className="mt-10 border-y border-rule">
        {clippings.map((clip) => (
          <article key={clip.slug} className="border-b border-rule py-6 last:border-b-0">
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_16rem]">
              <div>
                <p className="label-meta text-[0.66rem] text-rust">{clip.published ?? clip.created ?? "Undated"}</p>
                <h2 className="mt-2 font-display text-[1.75rem] leading-tight tracking-tight text-ink">
                  <Link href={clip.slug} className="transition-colors hover:text-rust">{clip.title}</Link>
                </h2>
                {clip.excerpt ? <p className="mt-3 max-w-[76ch] text-sm leading-relaxed text-ink-quiet">{clip.excerpt}</p> : null}
                {clip.tags.length ? <div className="mt-4 flex flex-wrap gap-2">{clip.tags.slice(0, 5).map((tag) => <span key={tag} className="label-mono text-[0.68rem] text-ink-faint">#{tag}</span>)}</div> : null}
              </div>
              <dl className="space-y-3 border-t border-rule pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                <Meta label="Path" value={clip.relativePath} />
                {clip.author ? <Meta label="Author" value={Array.isArray(clip.author) ? clip.author.join(", ") : clip.author} /> : null}
                {clip.sourceUrl ? <dt className="label-meta text-[0.64rem] text-ink-faint">Source</dt> : null}
                {clip.sourceUrl ? <dd><a href={clip.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 break-all text-xs text-rust underline underline-offset-4">Open source <ExternalLink className="size-3" /></a></dd> : null}
              </dl>
            </div>
          </article>
        ))}
      </div>

      {!clippings.length ? <p className="mt-8 border border-rule bg-surface-tint p-5 text-ink-quiet">No clippings are available.</p> : null}
    </main>
  )
}

function ArchiveDisabled({ title }: { title: string }) {
  return <main className="mx-auto max-w-3xl px-5 py-fluid-md sm:px-8"><p className="label-meta text-rust">Archive disabled</p><h1 className="mt-3 font-display text-section text-ink">{title}</h1><p className="mt-4 text-ink-quiet">Set ENABLE_ARCHIVE_PAGES=true to browse clippings.</p></main>
}

function Meta({ label, value }: { label: string; value: string }) {
  return <div><dt className="label-meta text-[0.64rem] text-ink-faint">{label}</dt><dd className="mt-1 break-words font-mono text-xs text-ink">{value}</dd></div>
}
