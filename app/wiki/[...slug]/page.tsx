import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Calendar, Tag } from "lucide-react"

import { getAllNotes, getNoteBySlug, getRelatedNotes } from "@/lib/content"
import { getBacklinks } from "@/lib/backlinks"
import { MarkdownRenderer } from "@/components/markdown-renderer"
import { TableOfContents, extractToc } from "@/components/table-of-contents"
import { SourceLineage } from "@/components/source-lineage"
import { getLineage } from "@/lib/lineage"

export function generateStaticParams() {
  return getAllNotes().map((note) => ({
    slug: note.slug.replace(/^\//, "").split("/").slice(1),
  }))
}

type PageProps = { params: Promise<{ slug: string[] }> }
function slugFromParams(slug: string[]) {
  return `/wiki/${slug.join("/")}`
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const note = getNoteBySlug(slugFromParams(slug))
  return note
    ? { title: note.title, description: note.description }
    : { title: "Not found" }
}

export default async function WikiNotePage({ params }: PageProps) {
  const { slug } = await params
  const note = getNoteBySlug(slugFromParams(slug))
  if (!note) notFound()

  const backlinks = getBacklinks(note.slug)
  const related = getRelatedNotes(note, 3)
  const tocItems = extractToc(note.rawContent)
  const lineage = getLineage(note.slug)
  const typeLabel = note.type.charAt(0).toUpperCase() + note.type.slice(1)

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
      <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_18rem]">

        {/* ── Main article column ── */}
        <article className="min-w-0 py-12 lg:py-16">

          {/* Breadcrumb */}
          <nav className="mb-10 flex items-center gap-2" aria-label="Breadcrumb">
            <Link
              href={`/${note.type === "concept" ? "concepts" : note.type === "entity" ? "entities" : note.type === "source" ? "sources" : note.type === "synthesis" ? "synthesis" : "wiki"}`}
              className="flex items-center gap-1.5 label-mono text-[0.72rem] text-ink-quiet transition-colors hover:text-rust"
            >
              <ArrowLeft className="size-3" />
              {typeLabel}s
            </Link>
            <span className="label-mono text-[0.68rem] text-ink-faint">/</span>
            <span className="label-mono text-[0.72rem] text-ink truncate">{note.title}</span>
          </nav>

          {/* Header */}
          <header className="mb-12 border-b border-rule pb-10">
            <p className="label-meta mb-5 text-rust">{typeLabel}</p>
            <h1 className="font-display text-[2.8rem] leading-[1.04] tracking-[-0.02em] text-ink text-balance sm:text-[3.5rem]">
              {note.title}
            </h1>
            {note.description && (
              <p className="mt-6 max-w-[65ch] text-[1.1rem] leading-[1.75] text-ink-quiet">
                {note.description}
              </p>
            )}

            {/* Metadata row */}
            <dl className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              {note.updated && (
                <div className="flex items-center gap-2">
                  <Calendar className="size-3.5 text-ink-faint" />
                  <dt className="sr-only">Updated</dt>
                  <dd className="label-mono text-[0.72rem] text-ink-quiet">
                    <time dateTime={note.updated}>{note.updated}</time>
                  </dd>
                </div>
              )}
              {note.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <Tag className="size-3.5 text-ink-faint" />
                  <dt className="sr-only">Tags</dt>
                  {note.tags.map((tag) => (
                    <dd key={tag}>
                      <Link
                        href={`/tags/${encodeURIComponent(tag)}`}
                        className="label-mono text-[0.72rem] text-ink-quiet underline underline-offset-4 decoration-rule transition-colors hover:text-rust hover:decoration-rust"
                      >
                        #{tag}
                      </Link>
                    </dd>
                  ))}
                </div>
              )}
            </dl>
          </header>

          {/* Body */}
          <MarkdownRenderer content={note.rawContent} />

          {/* Backlinks */}
          {backlinks.length > 0 && (
            <section className="mt-16 border-t border-rule pt-10" aria-labelledby="backlinks-title">
              <h2 id="backlinks-title" className="label-meta mb-6 text-rust">
                Linked from
              </h2>
              <ol className="space-y-0">
                {backlinks.map((bl) => (
                  <li key={bl.slug} className="border-b border-dashed border-rule last:border-b-0">
                    <Link
                      href={bl.slug}
                      className="group flex items-start justify-between gap-4 py-4 transition-colors"
                    >
                      <span>
                        <span className="block font-display text-lg leading-snug text-ink transition-colors group-hover:text-rust">
                          {bl.title}
                        </span>
                        {bl.description && (
                          <span className="mt-1 block text-sm leading-relaxed text-ink-quiet line-clamp-2">
                            {bl.description}
                          </span>
                        )}
                      </span>
                      <ArrowRight className="mt-1 size-3.5 shrink-0 text-ink-faint group-hover:text-rust transition-colors" />
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Source lineage */}
          <SourceLineage lineage={lineage} />

          {/* Related notes */}
          {related.length > 0 && (
            <section className="mt-14 border-t border-rule pt-10" aria-labelledby="related-title">
              <h2 id="related-title" className="label-meta mb-6 text-rust">
                Related
              </h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    href={item.slug}
                    className="group border-t border-rule pt-4 transition-colors"
                  >
                    <span className="label-meta block text-[0.64rem] text-ink-faint capitalize mb-2">
                      {item.type}
                    </span>
                    <span className="block font-display text-lg leading-tight text-ink group-hover:text-rust transition-colors">
                      {item.title}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>

        {/* ── Sidebar column (TOC) ── */}
        {tocItems.length > 0 && (
          <aside className="hidden xl:block">
            <div className="sticky top-20 py-16">
              <p className="label-meta mb-5 text-rust">On this page</p>
              <TableOfContents items={tocItems} />
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}
