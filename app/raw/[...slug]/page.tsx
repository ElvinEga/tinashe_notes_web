import { notFound } from "next/navigation"
import Link from "next/link"

import { MarkdownRenderer } from "@/components/markdown-renderer"
import { archivePagesEnabled, getRawSourceBySlug, getRawSources } from "@/lib/content"
import { formatBytes } from "@/lib/assets"
import { getLineage } from "@/lib/lineage"
import { SourceLineage } from "@/components/source-lineage"

export function generateStaticParams() {
  return getRawSources().map((item) => ({ slug: item.slug.replace(/^\/raw\//, "").split("/") }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params
  const item = getRawSourceBySlug(`/raw/${slug.join("/")}`)
  return { title: item?.title ?? "Raw document" }
}

export default async function RawDetailPage({ params }: { params: Promise<{ slug: string[] }> }) {
  if (!archivePagesEnabled()) notFound()
  const { slug } = await params
  const fullSlug = `/raw/${slug.join("/")}`
  const item = getRawSourceBySlug(fullSlug)
  if (!item) notFound()

  const lineage = getLineage(fullSlug)

  const isMarkdown = ["md", "mdx"].includes(item.extension)
  const isText = Boolean(item.rawContent)

  return (
    <main className="mx-auto max-w-5xl px-5 py-fluid-md sm:px-8 lg:px-12">
      <Link href="/raw" className="nav-link">Back to raw archive</Link>
      <header className="mt-8 border-y border-rule py-6">
        <p className="label-meta text-rust">Raw source document</p>
        <h1 className="mt-3 font-display text-section leading-none tracking-tight text-ink">{item.title}</h1>
        <dl className="mt-5 grid gap-3 text-sm text-ink-quiet sm:grid-cols-3">
          <Meta label="Path" value={item.relativePath} />
          <Meta label="Type" value={item.extension} />
          <Meta label="Size" value={formatBytes(item.size)} />
        </dl>
      </header>

      <div className="mt-8 border border-rule bg-surface-tint p-4 text-sm leading-relaxed text-ink-quiet">
        This is an unprocessed raw source from the vault. It is shown for reading and review, not as a polished wiki note.
      </div>

      <article className="mt-8">
        {isMarkdown && item.rawContent ? (
          <MarkdownRenderer content={item.rawContent} />
        ) : isText ? (
          <pre className="overflow-x-auto border border-rule bg-card p-5 font-mono text-sm leading-7 text-ink"><code>{item.rawContent}</code></pre>
        ) : (
          <div className="border border-rule bg-card p-6 text-ink-quiet">Preview is not available for this file type.</div>
        )}
      </article>

      <SourceLineage lineage={lineage} />
    </main>
  )
}

function Meta({ label, value }: { label: string; value: string }) {
  return <div><dt className="label-meta text-[0.64rem] text-ink-faint">{label}</dt><dd className="mt-1 break-words font-mono text-xs text-ink">{value}</dd></div>
}
