import { notFound } from "next/navigation"
import Link from "next/link"
import { ExternalLink } from "lucide-react"

import { MarkdownRenderer } from "@/components/markdown-renderer"
import { archivePagesEnabled, getClippingBySlug, getClippings } from "@/lib/content"
import { getLineage } from "@/lib/lineage"
import { SourceLineage } from "@/components/source-lineage"

export function generateStaticParams() {
  return getClippings().map((clip) => ({ slug: clip.slug.replace(/^\/clippings\//, "").split("/") }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params
  const clip = getClippingBySlug(`/clippings/${slug.join("/")}`)
  return { title: clip?.title ?? "Clipping" }
}

export default async function ClippingDetailPage({ params }: { params: Promise<{ slug: string[] }> }) {
  if (!archivePagesEnabled()) notFound()
  const { slug } = await params
  const fullSlug = `/clippings/${slug.join("/")}`
  const clip = getClippingBySlug(fullSlug)
  if (!clip) notFound()

  const lineage = getLineage(fullSlug)

  return (
    <main className="mx-auto max-w-5xl px-5 py-fluid-md sm:px-8 lg:px-12">
      <Link href="/clippings" className="nav-link">Back to clippings</Link>
      <header className="mt-8 border-y border-rule py-6">
        <p className="label-meta text-rust">Clipping</p>
        <h1 className="mt-3 font-display text-section leading-none tracking-tight text-ink">{clip.title}</h1>
        {clip.description ? <p className="mt-5 max-w-[70ch] text-ink-quiet">{clip.description}</p> : null}
      </header>

      <section className="mt-8 grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-4" aria-label="Clipping metadata">
        <MetaCard label="Path" value={clip.relativePath} />
        {clip.author ? <MetaCard label="Author" value={Array.isArray(clip.author) ? clip.author.join(", ") : clip.author} /> : null}
        {clip.published ? <MetaCard label="Published" value={clip.published} /> : null}
        {clip.created ? <MetaCard label="Created" value={clip.created} /> : null}
        {clip.sourceUrl ? (
          <div className="bg-page p-4">
            <dt className="label-meta text-[0.64rem] text-ink-faint">Source</dt>
            <dd className="mt-1"><a href={clip.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 break-all text-xs text-rust underline underline-offset-4">Open original <ExternalLink className="size-3" /></a></dd>
          </div>
        ) : null}
      </section>

      {clip.tags.length ? <div className="mt-6 flex flex-wrap gap-2">{clip.tags.map((tag) => <span key={tag} className="label-mono text-[0.68rem] text-ink-faint">#{tag}</span>)}</div> : null}

      <article className="mt-10">
        <MarkdownRenderer content={clip.rawContent} />
      </article>

      <SourceLineage lineage={lineage} />
    </main>
  )
}

function MetaCard({ label, value }: { label: string; value: string }) {
  return <div className="bg-page p-4"><dt className="label-meta text-[0.64rem] text-ink-faint">{label}</dt><dd className="mt-1 break-words font-mono text-xs text-ink">{value}</dd></div>
}
