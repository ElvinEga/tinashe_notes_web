import Link from "next/link"
import { FileText } from "lucide-react"

import { archivePagesEnabled, getRawSources } from "@/lib/content"
import { formatBytes } from "@/lib/assets"

export const metadata = { title: "Raw Archive" }

export default function RawPage() {
  if (!archivePagesEnabled()) return <ArchiveDisabled title="Raw Archive" />

  const items = getRawSources()

  return (
    <main className="mx-auto max-w-7xl px-5 py-fluid-md sm:px-8 lg:px-12">
      <header className="max-w-3xl">
        <p className="label-meta text-rust">Archive catalogue</p>
        <h1 className="mt-3 font-display text-section leading-none tracking-tight text-ink">Raw Archive</h1>
        <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-quiet">
          Original source files, exports, transcripts, and unprocessed material from the vault.
        </p>
      </header>

      <div className="mt-10 border-y border-rule">
        {items.map((item) => (
          <Link key={item.slug} href={item.slug} className="group grid gap-3 border-b border-rule py-5 last:border-b-0 md:grid-cols-[minmax(0,1fr)_8rem_8rem] md:items-start">
            <span>
              <span className="flex items-center gap-2 font-display text-[1.35rem] leading-tight text-ink transition-colors group-hover:text-rust">
                <FileText className="size-4 text-ink-faint" />
                {item.title}
              </span>
              <span className="label-mono mt-2 block text-[0.68rem] text-ink-faint">{item.relativePath}</span>
              {item.excerpt ? <span className="mt-3 block max-w-[76ch] text-sm leading-relaxed text-ink-quiet">{item.excerpt}</span> : null}
            </span>
            <span className="label-meta text-[0.66rem] text-ink-faint md:text-right">{item.extension}</span>
            <span className="label-mono text-[0.68rem] text-ink-faint md:text-right">{formatBytes(item.size)}{item.modified ? ` / ${item.modified}` : ""}</span>
          </Link>
        ))}
      </div>

      {!items.length ? <EmptyArchive label="No raw files are available." /> : null}
    </main>
  )
}

function ArchiveDisabled({ title }: { title: string }) {
  return <main className="mx-auto max-w-3xl px-5 py-fluid-md sm:px-8"><p className="label-meta text-rust">Archive disabled</p><h1 className="mt-3 font-display text-section text-ink">{title}</h1><p className="mt-4 text-ink-quiet">Set ENABLE_ARCHIVE_PAGES=true to browse raw vault material.</p></main>
}

function EmptyArchive({ label }: { label: string }) {
  return <p className="mt-8 border border-rule bg-surface-tint p-5 text-ink-quiet">{label}</p>
}
